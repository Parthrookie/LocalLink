import { useState } from "react";
import type { Provider } from "../../types/provider";
import type { Review } from "../../types/review";
import { providerStyles } from "../../styles/providerStyles";
import AboutTab from "./tabs/AboutTab";
import ServicesTab from "./tabs/ServicesTab";
import GalleryTab from "./tabs/GalleryTab";
import ReviewsTab from "./tabs/ReviewsTab";
import FAQsTab from "./tabs/FAQsTab";

type TabKey = "about" | "services" | "gallery" | "reviews" | "faqs";

const TABS: { key: TabKey; label: string }[] = [
  { key: "about", label: "About" },
  { key: "services", label: "Services" },
  { key: "gallery", label: "Gallery" },
  { key: "reviews", label: "Reviews" },
  { key: "faqs", label: "FAQs" },
];

interface Props {
  provider: Provider;
  reviews: Review[];
  onReviewAdded: () => void;
}

export default function ProviderTabs({ provider, reviews, onReviewAdded }: Props) {
  const [activeTab, setActiveTab] = useState<TabKey>("about");

  return (
    <div className={providerStyles.card}>
      <div className="px-4 sm:px-8 pt-2">
        <div className={providerStyles.tabsBar}>
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={
                activeTab === tab.key
                  ? providerStyles.tabButtonActive
                  : providerStyles.tabButton
              }
            >
              {tab.label}
              {activeTab === tab.key && (
                <span className={providerStyles.tabUnderline} />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 sm:p-8">
        {activeTab === "about" && (
          <AboutTab
            provider={provider}
            reviews={reviews}
            onViewAllReviews={() => setActiveTab("reviews")}
          />
        )}
        {activeTab === "services" && <ServicesTab provider={provider} />}
        {activeTab === "gallery" && <GalleryTab provider={provider} />}
        {activeTab === "reviews" && (
          <ReviewsTab
            provider={provider}
            reviews={reviews}
            onReviewAdded={onReviewAdded}
          />
        )}
        {activeTab === "faqs" && <FAQsTab />}
      </div>
    </div>
  );
}
