import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { HERO_IMAGE_URL } from '../services/seedData';
import { SafeImage } from '../components/SafeImage';

export function AboutPage() {
  useDocumentTitle('About Us');

  return (
    <div className="bg-[#FFF5E9] py-12 lg:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-10 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <h1 className="font-display text-4xl font-semibold tracking-tight text-[#54352F] sm:text-5xl [text-wrap:balance]">
              Crafted for joyful moments, inspired by home.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#7C5B54]">
              Creamy Studio began with a simple idea: bring the comforting warmth of classic South Asian
              desserts — saffron rabri, toasted pistachios, ripe summer mangoes, and rich dark cocoa — into
              a bright, modern ice cream parlour experience.
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#7C5B54]">
              Every batch is churned slowly for dense, velvety texture and packed cold so every scoop, waffle
              cone, and family tub reaches your doorstep just the way it tastes in our kitchen.
            </p>
            <div className="mt-8">
              <Link
                to="/flavours"
                className="inline-flex min-h-11 items-center rounded-full bg-[#54352F] px-7 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3F2622]"
              >
                Explore Our Flavours
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full overflow-hidden rounded-[2rem] bg-white shadow-lg shadow-[#54352F]/8">
              <SafeImage
                src={HERO_IMAGE_URL}
                alt="Creamy Studio artisanal ice cream collection"
                fallbackColor="#75DCCB"
                className="h-full min-h-[300px] w-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-8 border-t border-[#EBD8C3] pt-12 md:grid-cols-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#54352F]">01. Honest Ingredients</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#7C5B54]">
              Real mango purée, roasted Iranian pistachios, pure cocoa ganache, strawberries, and cardamom milk reduction.
            </p>
          </div>
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#54352F]">02. Small-Batch Freshness</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#7C5B54]">
              We churn in modest daily batches so colour, aroma, and creaminess stay unmistakably fresh.
            </p>
          </div>
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#54352F]">03. Chilled Doorstep Delivery</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#7C5B54]">
              Every delivery order travels insulated to arrive firm, cool, and ready to scoop straight away.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
