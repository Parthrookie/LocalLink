import type { Provider } from "../../types/provider";
import { providerStyles } from "../../styles/providerStyles";
import { Phone, Mail } from "lucide-react";

interface Props {
  provider: Provider;
}

export default function ProviderContactCard({
  provider,
}: Props) {
  return (
    <div className={providerStyles.contactSection}>
      <h2 className="text-xl font-semibold mb-5">
        Contact Provider
      </h2>

      <div className="space-y-5">

        <div className="flex gap-3">
          <Phone className="text-blue-600" />
          <div>
            <p className="font-medium">Phone</p>
            <p className="text-gray-600">
              {provider.phone}
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <Mail className="text-blue-600" />
          <div>
            <p className="font-medium">Email</p>
            <p className="text-gray-600 break-all">
              {provider.email}
            </p>
          </div>
        </div>

      </div>

      <div className="mt-6 space-y-3">

        <a
          href={`tel:${provider.phone}`}
          className={providerStyles.primaryButton}
        >
          Call Now
        </a>

        <a
          href={`mailto:${provider.email}`}
          className={providerStyles.secondaryButton}
        >
          Send Email
        </a>

      </div>
    </div>
  );
}