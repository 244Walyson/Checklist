FROM python:3.11-slim

# Instala dependências do sistema
RUN apt-get update && apt-get install -y \
    libmagic1 \
    libmagic-dev \
    ffmpeg \
    && rm -rf /var/lib/apt/lists/*

# Define diretório de trabalho
WORKDIR /app

# Copia requirements e instala dependências Python
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copia código da aplicação
COPY . .

# Cria diretório para arquivos temporários
RUN mkdir -p /tmp

# Expõe portas
EXPOSE 8000 8765

# Comando para iniciar a aplicação
CMD ["python", "app.py"]