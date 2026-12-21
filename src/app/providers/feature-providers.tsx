import { ReactNode } from 'react';
import { featureProviders } from '@/app/modules/registry';

interface FeatureProvidersProps {
  children: ReactNode;
}

/** Nests every registered feature module's Provider around the app content. */
const FeatureProviders = ({ children }: FeatureProvidersProps) => (
  <>
    {featureProviders.reduceRight<ReactNode>(
      (content, Provider) => (
        <Provider>{content}</Provider>
      ),
      children
    )}
  </>
);

export default FeatureProviders;
