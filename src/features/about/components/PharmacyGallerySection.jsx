import { useState } from 'react';
import {
  ClipMediaReveal,
  CropTextReveal,
  ScrollStaggerGroup
} from '../../../shared/animations';
import { Modal } from '../../../shared/ui';

export default function PharmacyGallerySection({ branch }) {
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const fridgeTemp = branch?.coldChainFridges?.[0]?.tempC;

  const galleryItems = [
    {
      id: 'racks',
      spanCls: 'md:col-span-2 lg:col-span-6',
      src: '/images/medicine-racks.png',
      alt: 'Air-conditioned medicine storage racks at Medora Apothecary',
      cursor: 'VIEW',
      title: 'Climate-Controlled Storage Racks',
      caption: 'Maintained at 20°C–23°C year-round with barcode-indexed aisles.'
    },
    {
      id: 'cold-chain',
      spanCls: 'lg:col-span-3',
      src: '/images/cold-chain-fridge.png',
      alt: 'Digital 2 to 8 degrees Celsius cold-chain refrigerator',
      cursor: 'COLD CHAIN',
      title: '2°C–8°C Cold-Chain Unit',
      caption: fridgeTemp
        ? `Live digital logger at ${fridgeTemp}°C for insulin & vaccines.`
        : 'Dedicated insulin & vaccine logger.'
    },
    {
      id: 'consultation',
      spanCls: 'lg:col-span-3',
      src: '/images/consultation-desk.png',
      alt: 'Private pharmacist consultation desk at Medora Apothecary',
      cursor: 'VIEW',
      title: 'Pharmacist Consultation Desk',
      caption: 'Private dosage & interaction guidance.'
    }
  ];

  return (
    <section className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 pb-12 lg:pb-16 2xl:pb-20">
      <div className="mb-8">
        <CropTextReveal
          as="h2"
          variant="heading"
          text="Inside Our Pharmacy"
          className="font-display text-[26px] sm:text-headline-lg-mobile lg:text-headline-lg 2xl:text-[40px] leading-[1.2] text-ink-charcoal"
        />
        <CropTextReveal
          as="p"
          variant="paragraph"
          delay={0.14}
          text={`A look inside our climate-controlled dispensary at ${branch?.shortName || 'Greater Kailash Part II'}.`}
          className="font-body text-body-md text-muted-slate mt-1.5"
        />
      </div>

      <ScrollStaggerGroup
        selector=".gallery-card"
        y={56}
        duration={1.6}
        stagger={0.12}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 2xl:gap-6 items-stretch"
      >
        {galleryItems.map((item, idx) => (
          <figure
            key={item.id}
            className={`gallery-card cb-bento-card ${item.spanCls} bg-card-surface border border-border-architectural hover:border-primary/45 rounded-xl overflow-hidden flex flex-col`}
          >
            <button
              type="button"
              onClick={() => setSelectedPhoto(item)}
              data-cursor={item.cursor}
              aria-label={`Inspect photo: ${item.title}`}
              className="block w-full p-0 border-0 bg-transparent text-left cursor-pointer"
            >
              <ClipMediaReveal
                src={item.src}
                fallbackSrc="/images/home-counter.png"
                alt={item.alt}
                delay={idx * 0.1}
                parallaxSpeed={7}
                loading="lazy"
                className="w-full"
                mediaClassName="h-[240px] sm:h-[300px] 2xl:h-[340px]"
              />
            </button>
            <figcaption className="p-4 sm:p-5 bg-stone-surface border-t border-border-architectural flex-1">
              <p className="font-label text-label-md font-semibold text-ink-charcoal">
                {item.title}
              </p>
              <p className="font-body text-body-sm text-muted-slate mt-1">{item.caption}</p>
            </figcaption>
          </figure>
        ))}
      </ScrollStaggerGroup>

      <Modal
        open={Boolean(selectedPhoto)}
        onClose={() => setSelectedPhoto(null)}
        title={selectedPhoto?.title || ''}
        description={selectedPhoto?.caption || ''}
        maxWidth={820}
      >
        {selectedPhoto && (
          <img
            src={selectedPhoto.src}
            alt={selectedPhoto.alt}
            className="w-full max-h-[65vh] object-contain rounded-lg bg-stone-surface border border-border-architectural"
          />
        )}
      </Modal>
    </section>
  );
}
