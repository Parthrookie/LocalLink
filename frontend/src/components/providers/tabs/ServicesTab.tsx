import { Wrench } from "lucide-react";
import type { Provider } from "../../../types/provider";

interface Props {
  provider: Provider;
}

export default function ServicesTab({ provider }: Props) {
  const skills = provider.skills ?? [];

  if (skills.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <Wrench className="mx-auto mb-3 text-gray-300" size={36} />
        <p>This provider hasn't listed any services yet.</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-5">Services Offered</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {skills.map((skill, index) => (
          <div
            key={index}
            className="flex items-center gap-3 bg-gray-50 border border-gray-100 rounded-xl p-4 hover:shadow-sm transition-shadow"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
              <Wrench size={18} />
            </div>
            <div>
              <p className="font-medium text-gray-900">{skill}</p>
              <p className="text-sm text-gray-500">{provider.category}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
