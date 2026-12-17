import { useRouter } from "expo-router";
import { Onboarding } from "../src/onboarding-screen";
import { useAppStore } from "../src/store-context";

export default function OnboardingRoute() {
  const router = useRouter();
  const { store } = useAppStore();
  return <Onboarding store={store} router={router} />;
}
