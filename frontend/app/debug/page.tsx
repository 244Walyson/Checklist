import LottieController from "../components/LottieController";

export default function DebugPage() {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <div className="container mx-auto py-4">
        <div className="mb-4">
          <a
            href="/"
            className="inline-flex items-center px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
          >
            ← Voltar para Tela Cheia
          </a>
        </div>
        <LottieController />
      </div>
    </div>
  );
}
