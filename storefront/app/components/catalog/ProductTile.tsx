import {Link} from 'react-router';
import {Image} from '@shopify/hydrogen';
import {
  GENERATION_LABELS,
  type CatalogMoney,
  type CatalogProduct,
  type GenerationFilter,
} from '~/lib/catalog/types';
import {CheckIcon, NoPhotoIcon} from './icons';

const formatters = new Map<string, Intl.NumberFormat>();
export function formatMoney({amount, currencyCode}: CatalogMoney) {
  let f = formatters.get(currencyCode);
  if (!f) {
    f = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
    });
    formatters.set(currencyCode, f);
  }
  return f.format(Number.parseFloat(amount));
}

function FitLine({
  product,
  selected,
}: {
  product: CatalogProduct;
  selected: GenerationFilter;
}) {
  const gens = product.generations;
  if (gens.length === 0) {
    return <p className="tile-fit tile-fit--unknown">Fit not specified</p>;
  }
  if (selected !== 'all' && gens.includes(selected)) {
    return (
      <p className="tile-fit tile-fit--match">
        <CheckIcon className="tile-fit-icon" />
        Fits your {GENERATION_LABELS[selected].name}
      </p>
    );
  }
  const text =
    gens.length === 2
      ? 'Fits 1st & 2nd gen'
      : `Fits ${GENERATION_LABELS[gens[0]].name} (${GENERATION_LABELS[gens[0]].years})`;
  return <p className="tile-fit">{text}</p>;
}

export function ProductTile({
  product,
  selectedGeneration,
  eager,
  isSample,
}: {
  product: CatalogProduct;
  selectedGeneration: GenerationFilter;
  eager: boolean;
  /** Demo product: its price and details are invented. */
  isSample: boolean;
}) {
  const {image, compareAtPrice} = product;
  return (
    <li className="tile">
      <Link
        className="tile-link"
        to={`/products/${product.handle}`}
        prefetch="intent"
      >
        <div className="tile-media">
          {image ? (
            <Image
              data={{
                url: image.url,
                altText: image.altText ?? product.title,
                width: image.width ?? undefined,
                height: image.height ?? undefined,
              }}
              aspectRatio="1/1"
              sizes="(min-width: 64em) 22vw, (min-width: 40em) 30vw, 48vw"
              loading={eager ? 'eager' : 'lazy'}
            />
          ) : (
            <div className="tile-nophoto">
              <NoPhotoIcon />
              <span>Photo coming soon</span>
            </div>
          )}
          {!product.available && <span className="tile-badge">Sold out</span>}
          {isSample && image && (
            <span className="tile-sample-image">Sample image</span>
          )}
        </div>
        <h3 className="tile-title">{product.title}</h3>
      </Link>
      <p className="tile-price">
        {compareAtPrice ? (
          <>
            <span className="tile-price-sale">
              <span className="visually-hidden">Sale price </span>
              {formatMoney(product.price)}
            </span>{' '}
            <s className="tile-price-was">
              <span className="visually-hidden">Regular price </span>
              {formatMoney(compareAtPrice)}
            </s>
          </>
        ) : (
          formatMoney(product.price)
        )}
        {isSample && <span className="tile-sample">Sample</span>}
      </p>
      <FitLine product={product} selected={selectedGeneration} />
    </li>
  );
}
