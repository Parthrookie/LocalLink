import type { Provider } from "../../types/profile";

interface ProviderInfoCardProps {
  provider: Provider;
}

export default function ProviderInfoCard({
  provider,
}: ProviderInfoCardProps) {
  return (
    <div className="mb-6">
      <h2 className="text-xl font-semibold">
        My Provider
      </h2>

      <p className="mt-2">
        <strong>Name:</strong> {provider.name}
      </p>
    </div>
  );
}