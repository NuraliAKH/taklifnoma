import React, { lazy, Suspense } from 'react';
import type { WebsiteTemplateProps } from './types';
import { Loader2 } from 'lucide-react';

const SimpleWeddingSite = lazy(() =>
  import('./SimpleWeddingSite').then((m) => ({ default: m.SimpleWeddingSite }))
);
const MarmarWeddingSite = lazy(() =>
  import('./MarmarWeddingSite').then((m) => ({ default: m.MarmarWeddingSite }))
);
const AnorWeddingSite = lazy(() =>
  import('./AnorWeddingSite').then((m) => ({ default: m.AnorWeddingSite }))
);
const HilalWeddingSite = lazy(() =>
  import('./HilalWeddingSite').then((m) => ({ default: m.HilalWeddingSite }))
);
const TaklifetPinkSite = lazy(() =>
  import('./TaklifetPinkSite').then((m) => ({ default: m.TaklifetPinkSite }))
);
const MalikaUlugbekWeddingSite = lazy(() =>
  import('./MalikaUlugbekWeddingSite').then((m) => ({ default: m.MalikaUlugbekWeddingSite }))
);
const OliveEnvelopeWeddingSite = lazy(() =>
  import('./OliveEnvelopeWeddingSite').then((m) => ({ default: m.OliveEnvelopeWeddingSite }))
);
const SwanLakeWeddingSite = lazy(() =>
  import('./SwanLakeWeddingSite').then((m) => ({ default: m.SwanLakeWeddingSite }))
);
const VelvetWeddingSite = lazy(() =>
  import('./VelvetWeddingSite').then((m) => ({ default: m.VelvetWeddingSite }))
);
const GoldenKeyWeddingSite = lazy(() =>
  import('./GoldenKeyWeddingSite').then((m) => ({ default: m.GoldenKeyWeddingSite }))
);

const BirthdayCelebrationSite: React.FC<WebsiteTemplateProps> = (props) =>
  React.createElement(SimpleWeddingSite, { ...props, visualVariant: 'birthday' });

const SapphireHilalWeddingSite: React.FC<WebsiteTemplateProps> = (props) =>
  React.createElement(HilalWeddingSite, { ...props, visualVariant: 'sapphire' });

const RoseHilalWeddingSite: React.FC<WebsiteTemplateProps> = (props) =>
  React.createElement(HilalWeddingSite, { ...props, visualVariant: 'rose' });

const ChampagneHilalWeddingSite: React.FC<WebsiteTemplateProps> = (props) =>
  React.createElement(HilalWeddingSite, { ...props, visualVariant: 'champagne-hilal' });

const DustyRoseHilalWeddingSite: React.FC<WebsiteTemplateProps> = (props) =>
  React.createElement(HilalWeddingSite, { ...props, visualVariant: 'dusty-rose-hilal' });

const DustyBlueHilalWeddingSite: React.FC<WebsiteTemplateProps> = (props) =>
  React.createElement(HilalWeddingSite, { ...props, visualVariant: 'dusty-blue-hilal' });

const NavyHilalWeddingSite: React.FC<WebsiteTemplateProps> = (props) =>
  React.createElement(HilalWeddingSite, { ...props, visualVariant: 'navy-hilal' });

const BurgundyHilalWeddingSite: React.FC<WebsiteTemplateProps> = (props) =>
  React.createElement(HilalWeddingSite, { ...props, visualVariant: 'burgundy-hilal' });

const RoseEnvelopeWeddingSite: React.FC<WebsiteTemplateProps> = (props) =>
  React.createElement(TaklifetPinkSite, { ...props, visualVariant: 'pink-envelope' });

const EmeraldEnvelopeWeddingSite: React.FC<WebsiteTemplateProps> = (props) =>
  React.createElement(TaklifetPinkSite, { ...props, visualVariant: 'emerald-envelope' });

const ChampagneEnvelopeWeddingSite: React.FC<WebsiteTemplateProps> = (props) =>
  React.createElement(TaklifetPinkSite, { ...props, visualVariant: 'champagne-envelope' });

const DustyRoseEnvelopeWeddingSite: React.FC<WebsiteTemplateProps> = (props) =>
  React.createElement(TaklifetPinkSite, { ...props, visualVariant: 'dusty-rose-envelope' });

const DustyBlueEnvelopeWeddingSite: React.FC<WebsiteTemplateProps> = (props) =>
  React.createElement(TaklifetPinkSite, { ...props, visualVariant: 'dusty-blue-envelope' });

const NavyEnvelopeWeddingSite: React.FC<WebsiteTemplateProps> = (props) =>
  React.createElement(TaklifetPinkSite, { ...props, visualVariant: 'navy-envelope' });

const BurgundyEnvelopeWeddingSite: React.FC<WebsiteTemplateProps> = (props) =>
  React.createElement(TaklifetPinkSite, { ...props, visualVariant: 'burgundy-envelope' });

const EmeraldOliveWeddingSite: React.FC<WebsiteTemplateProps> = (props) =>
  React.createElement(OliveEnvelopeWeddingSite, { ...props, visualVariant: 'olive-emerald' });

const ChampagneOliveWeddingSite: React.FC<WebsiteTemplateProps> = (props) =>
  React.createElement(OliveEnvelopeWeddingSite, { ...props, visualVariant: 'olive-champagne' });

const DustyRoseOliveWeddingSite: React.FC<WebsiteTemplateProps> = (props) =>
  React.createElement(OliveEnvelopeWeddingSite, { ...props, visualVariant: 'olive-dusty-rose' });

const DustyBlueOliveWeddingSite: React.FC<WebsiteTemplateProps> = (props) =>
  React.createElement(OliveEnvelopeWeddingSite, { ...props, visualVariant: 'olive-dusty-blue' });

const NavyOliveWeddingSite: React.FC<WebsiteTemplateProps> = (props) =>
  React.createElement(OliveEnvelopeWeddingSite, { ...props, visualVariant: 'olive-navy' });

const BurgundyOliveWeddingSite: React.FC<WebsiteTemplateProps> = (props) =>
  React.createElement(OliveEnvelopeWeddingSite, { ...props, visualVariant: 'olive-burgundy' });

// Map of Template ID / Slug to Component
export const siteTemplatesRegistry: Record<string | number, React.ComponentType<WebsiteTemplateProps>> = {
  // Template ID 4: Zar Atlas Web
  4: SimpleWeddingSite,
  'zar-atlas': SimpleWeddingSite,
  'zar_atlas': SimpleWeddingSite,
  
  // Template ID 5: Marmar Web
  5: MarmarWeddingSite,
  'marmar': MarmarWeddingSite,

  // Template ID 6: Anor Web
  6: AnorWeddingSite,
  'anor': AnorWeddingSite,

  // Template ID 7: Hilal Emerald Islamic Web
  7: HilalWeddingSite,
  'hilal': HilalWeddingSite,
  'emerald': HilalWeddingSite,

  // Template ID 11: Sapphire & silver Hilal variation
  11: SapphireHilalWeddingSite,
  'sapphire-hilal': SapphireHilalWeddingSite,

  // Template ID 12: Rose & blush Hilal variation
  12: RoseHilalWeddingSite,
  'rose-hilal': RoseHilalWeddingSite,

  // Template IDs 20-24: additional Hilal color collections
  20: ChampagneHilalWeddingSite,
  'champagne-hilal': ChampagneHilalWeddingSite,
  21: DustyRoseHilalWeddingSite,
  'dusty-rose-hilal': DustyRoseHilalWeddingSite,
  22: DustyBlueHilalWeddingSite,
  'dusty-blue-hilal': DustyBlueHilalWeddingSite,
  23: NavyHilalWeddingSite,
  'navy-hilal': NavyHilalWeddingSite,
  24: BurgundyHilalWeddingSite,
  'burgundy-hilal': BurgundyHilalWeddingSite,

  // Template ID 8: Taklifet Pink Lavender Floral Web
  8: TaklifetPinkSite,
  'taklifet-pink': TaklifetPinkSite,
  'flower': TaklifetPinkSite,
  'pink': TaklifetPinkSite,

  // Template ID 13: rose-pink envelope variation
  13: RoseEnvelopeWeddingSite,
  'rose-envelope': RoseEnvelopeWeddingSite,

  // Template ID 14: emerald and gold envelope variation
  14: EmeraldEnvelopeWeddingSite,
  'emerald-envelope': EmeraldEnvelopeWeddingSite,

  // Template IDs 15-19: additional envelope color collections
  15: ChampagneEnvelopeWeddingSite,
  'champagne-envelope': ChampagneEnvelopeWeddingSite,
  16: DustyRoseEnvelopeWeddingSite,
  'dusty-rose-envelope': DustyRoseEnvelopeWeddingSite,
  17: DustyBlueEnvelopeWeddingSite,
  'dusty-blue-envelope': DustyBlueEnvelopeWeddingSite,
  18: NavyEnvelopeWeddingSite,
  'navy-envelope': NavyEnvelopeWeddingSite,
  19: BurgundyEnvelopeWeddingSite,
  'burgundy-envelope': BurgundyEnvelopeWeddingSite,

  // Template ID 9: Malika & Ulugbek Silk Gold Luxury Web
  9: MalikaUlugbekWeddingSite,
  'malika-ulugbek': MalikaUlugbekWeddingSite,
  'gold-silk': MalikaUlugbekWeddingSite,
  'silk': MalikaUlugbekWeddingSite,

  // Template ID 25: editorial olive envelope inspired by the reference video
  25: OliveEnvelopeWeddingSite,
  'olive-envelope': OliveEnvelopeWeddingSite,
  'olive-editorial': OliveEnvelopeWeddingSite,

  // Template IDs 26-31: color-only Olive Editorial collection
  26: EmeraldOliveWeddingSite,
  'olive-emerald': EmeraldOliveWeddingSite,
  27: ChampagneOliveWeddingSite,
  'olive-champagne': ChampagneOliveWeddingSite,
  28: DustyRoseOliveWeddingSite,
  'olive-dusty-rose': DustyRoseOliveWeddingSite,
  29: DustyBlueOliveWeddingSite,
  'olive-dusty-blue': DustyBlueOliveWeddingSite,
  30: NavyOliveWeddingSite,
  'olive-navy': NavyOliveWeddingSite,
  31: BurgundyOliveWeddingSite,
  'olive-burgundy': BurgundyOliveWeddingSite,

  // Template ID 33: Swan Lake painted-lake website with palette picker
  33: SwanLakeWeddingSite,
  'swan-lake': SwanLakeWeddingSite,
  // Template ID 34: Velvet editorial wedding website
  34: VelvetWeddingSite,
  'velvet': VelvetWeddingSite,
  // Template ID 35: Golden Key (gold lock medallion cover)
  35: GoldenKeyWeddingSite,
  'golden-key': GoldenKeyWeddingSite,

  simple: SimpleWeddingSite,
  default: SimpleWeddingSite,
  birthday: BirthdayCelebrationSite,
  'birthday-celebration': BirthdayCelebrationSite,
};

export interface DispatcherProps extends WebsiteTemplateProps {
  templateId?: number | string;
}

export const WebsiteTemplateDispatcher: React.FC<DispatcherProps> = ({
  templateId,
  ...props
}) => {
  const Component: React.ComponentType<WebsiteTemplateProps> = 
    (templateId && siteTemplatesRegistry[templateId])
      ? siteTemplatesRegistry[templateId]
      : SimpleWeddingSite;

  return React.createElement(
    Suspense,
    {
      fallback: React.createElement(
        'div',
        { className: 'min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-100' },
        React.createElement(Loader2, { className: 'w-8 h-8 text-amber-500 animate-spin' })
      )
    },
    React.createElement(Component, props)
  );
};

export * from './types';
export * from './palettes';
