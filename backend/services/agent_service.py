import os
import logging
from services.qdrant_service import QdrantService
from langchain_qdrant import QdrantVectorStore
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_openai import ChatOpenAI
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.chains import RetrievalQA
from langchain.agents import Tool, AgentExecutor, create_react_agent
from langchain.memory import ConversationBufferMemory
from langchain import hub

logger = logging.getLogger(__name__)

class AgentService:
    def __init__(self, k_retriever: int = 5, llm_provider: str = "gemini"):
        """
        Serviço de agente com RAG usando Qdrant e LangChain.

        :param k_retriever: número de documentos mais relevantes a buscar
        :param llm_provider: provedor do LLM ('gemini' ou 'openai')
        """
        self.qdrant_service = QdrantService()
        self.k_retriever = k_retriever
        self.llm_provider = llm_provider

        # 1. Configurar Embeddings (Deve corresponder ao usado no QdrantService)
        # O QdrantService usa 'all-MiniLM-L6-v2' via sentence_transformers
        self.embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

        # 2. Configurar o Vector Store do LangChain conectando ao Qdrant existente
        self.vectorstore = QdrantVectorStore(
            client=self.qdrant_service.client,
            collection_name=self.qdrant_service.collection_name,
            embedding=self.embeddings
        )

        # 3. Configurar o LLM escolhido
        self.llm = self._initialize_llm(llm_provider)

        # 4. Configurar o Retriever
        self.retriever = self.vectorstore.as_retriever(
            search_type="similarity",
            search_kwargs={"k": k_retriever}
        )

        # 5. Criar Chain de RAG
        self.rag_chain = RetrievalQA.from_chain_type(
            llm=self.llm,
            retriever=self.retriever,
            chain_type="stuff",
            # return_source_documents=True -> deprecated in some versions, kept for now
            return_source_documents=True
        )

        # 6. Definir Ferramentas (Tools)
        self.tools = [
            Tool(
                name="BaseConhecimento",
                func=self._rag_wrapper,
                description=(
                    "Use esta ferramenta para buscar informações nos documentos carregados no sistema. "
                    "Sempre que o usuário fizer uma pergunta que requer conhecimento específico, use esta ferramenta."
                )
            )
        ]

        # 7. Memória para conversação
        self.memory = ConversationBufferMemory(
            memory_key="chat_history",
            return_messages=True
        )

        # 8. Inicializar o Agente (Nova Sintaxe)
        # Puxa o prompt padrão do React Agent do hub
        prompt = hub.pull("hwchase17/react-chat")

        agent = create_react_agent(self.llm, self.tools, prompt)

        self.agent_executor = AgentExecutor(
            agent=agent,
            tools=self.tools,
            verbose=True,
            memory=self.memory,
            handle_parsing_errors=True
        )

        logger.info(f"Agente inicializado com provider: {llm_provider}")

    def _initialize_llm(self, provider: str):
        """Inicializa o LLM apropriado baseado na configuração"""

        if provider.lower() == "gemini":
            api_key = os.getenv("GEMINI_API_KEY")
            if not api_key:
                raise ValueError("GEMINI_API_KEY não configurada")

            return ChatGoogleGenerativeAI(
                model="gemini-2.5-flash",
                google_api_key=api_key,
                temperature=0.3
            )

        elif provider.lower() == "openai":
            api_key = os.getenv("OPENAI_API_KEY")
            if not api_key:
                # Fallback para log apenas se estiver tentando usar
                logger.warning("OPENAI_API_KEY não configurada")

            return ChatOpenAI(
                model_name="gpt-4",
                openai_api_key=api_key,
                temperature=0.3
            )
        else:
            raise ValueError(f"Provider desconhecido: {provider}")

    def _rag_wrapper(self, query: str) -> str:
        """Wrapper para formatar a saída do RAG para o agente"""
        try:
            result = self.rag_chain.invoke(query)
            return result.get('result', 'Não encontrei informações relevantes.')
        except Exception as e:
            logger.error(f"Erro no RAG: {e}")
            return f"Erro ao consultar base de conhecimento: {str(e)}"

    def run_agent(self, query: str) -> str:
        """
        Executa o agente
        """
        try:
            # invoke é a nova chamada padrão para chains/agentes
            response = self.agent_executor.invoke({"input": query})
            # O output do agent executor geralmente está na chave 'output'
            return response.get("output", "Desculpe, não consegui gerar uma resposta.")
        except Exception as e:
            logger.error(f"Erro ao executar agente: {e}")
            return "Desculpe, ocorreu um erro ao processar sua solicitação."
