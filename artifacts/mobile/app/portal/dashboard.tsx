import { Redirect } from 'expo-router';
import { usePortal } from '@/context/PortalContext';

export default function PortalDashboardRedirect() {
  const { activeUniversityId } = usePortal();
  if (activeUniversityId) {
    return <Redirect href="/portal/(tabs)/dashboard" />;
  }
  return <Redirect href="/portal" />;
}
