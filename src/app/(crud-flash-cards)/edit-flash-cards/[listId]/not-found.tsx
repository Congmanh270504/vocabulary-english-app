import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center space-y-6 max-w-md mx-auto px-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-gray-900">404</h1>
          <h2 className="text-xl font-semibold text-gray-700">
            Flashcard Set Not Found
          </h2>
          <p className="text-gray-600">
            The flashcard set you're looking for doesn't exist or you don't have
            permission to access it.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild variant="outline">
            <Link
              href="/create-flash-cards"
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Go Back
            </Link>
          </Button>

          <Button asChild>
            <Link href="/list-vocabulary">View All Sets</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
