/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable eslint-comments/no-unlimited-disable */
/* eslint-disable */
import type * as StorefrontAPI from '@shopify/hydrogen/storefront-api-types';

export type TrustBadgesQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type TrustBadgesQuery = {
  metaobject?: StorefrontAPI.Maybe<{
    fields: Array<Pick<StorefrontAPI.MetaobjectField, 'key' | 'value'>>;
  }>;
};

export type CollectionFacetCardsQueryVariables = StorefrontAPI.Exact<{
  ids:
    | Array<StorefrontAPI.Scalars['ID']['input']>
    | StorefrontAPI.Scalars['ID']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type CollectionFacetCardsQuery = {
  nodes: Array<
    StorefrontAPI.Maybe<
      Pick<
        StorefrontAPI.Product,
        'id' | 'handle' | 'title' | 'publishedAt' | 'productType' | 'tags'
      > & {
        options: Array<
          Pick<StorefrontAPI.ProductOption, 'name'> & {
            optionValues: Array<
              Pick<StorefrontAPI.ProductOptionValue, 'name'> & {
                firstSelectableVariant?: StorefrontAPI.Maybe<
                  Pick<
                    StorefrontAPI.ProductVariant,
                    'id' | 'availableForSale'
                  > & {
                    selectedOptions: Array<
                      Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
                    >;
                    image?: StorefrontAPI.Maybe<
                      Pick<
                        StorefrontAPI.Image,
                        'id' | 'url' | 'altText' | 'width' | 'height'
                      >
                    >;
                    price: Pick<
                      StorefrontAPI.MoneyV2,
                      'amount' | 'currencyCode'
                    >;
                    compareAtPrice?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
                    >;
                  }
                >;
              }
            >;
          }
        >;
        media: {
          nodes: Array<
            | Pick<StorefrontAPI.ExternalVideo, 'alt'>
            | (Pick<StorefrontAPI.MediaImage, 'alt'> & {
                image?: StorefrontAPI.Maybe<
                  Pick<
                    StorefrontAPI.Image,
                    'id' | 'url' | 'altText' | 'width' | 'height'
                  >
                >;
              })
            | Pick<StorefrontAPI.Model3d, 'alt'>
            | Pick<StorefrontAPI.Video, 'alt'>
          >;
        };
        groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        category?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.TaxonomyCategory, 'name'>
        >;
        featuredImage?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'altText' | 'url' | 'width' | 'height'
          >
        >;
        cardVideo: {
          nodes: Array<
            | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
            | Pick<StorefrontAPI.MediaImage, 'alt'>
            | Pick<StorefrontAPI.Model3d, 'alt'>
            | (Pick<StorefrontAPI.Video, 'alt'> & {
                sources: Array<
                  Pick<StorefrontAPI.VideoSource, 'url' | 'mimeType' | 'height'>
                >;
              })
          >;
        };
        collections: {
          nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
        };
        selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.ProductVariant,
            'id' | 'availableForSale' | 'sku'
          > & {
            price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
            >;
          }
        >;
        priceRange: {
          minVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
          maxVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
        };
      }
    >
  >;
};

export type FaqsQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type FaqsQuery = {
  metaobjects: {
    nodes: Array<
      Pick<StorefrontAPI.Metaobject, 'handle'> & {
        fields: Array<Pick<StorefrontAPI.MetaobjectField, 'key' | 'value'>>;
      }
    >;
  };
};

export type MoneyFragment = Pick<
  StorefrontAPI.MoneyV2,
  'currencyCode' | 'amount'
>;

export type CartLineFragment = Pick<
  StorefrontAPI.CartLine,
  'id' | 'quantity'
> & {
  attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
  cost: {
    totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    amountPerQuantity: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
    >;
  };
  merchandise: Pick<
    StorefrontAPI.ProductVariant,
    'id' | 'availableForSale' | 'requiresShipping' | 'title'
  > & {
    compareAtPrice?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
    >;
    price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    image?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
    >;
    product: Pick<StorefrontAPI.Product, 'handle' | 'title' | 'id' | 'vendor'>;
    selectedOptions: Array<
      Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
    >;
  };
  parentRelationship?: StorefrontAPI.Maybe<{
    parent: Pick<StorefrontAPI.CartLine, 'id'>;
  }>;
};

export type CartLineComponentFragment = Pick<
  StorefrontAPI.ComponentizableCartLine,
  'id' | 'quantity'
> & {
  attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
  cost: {
    totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    amountPerQuantity: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
    >;
  };
  merchandise: Pick<
    StorefrontAPI.ProductVariant,
    'id' | 'availableForSale' | 'requiresShipping' | 'title'
  > & {
    compareAtPrice?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
    >;
    price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    image?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
    >;
    product: Pick<StorefrontAPI.Product, 'handle' | 'title' | 'id' | 'vendor'>;
    selectedOptions: Array<
      Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
    >;
  };
  lineComponents: Array<
    Pick<StorefrontAPI.CartLine, 'id' | 'quantity'> & {
      attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
      cost: {
        totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
        amountPerQuantity: Pick<
          StorefrontAPI.MoneyV2,
          'currencyCode' | 'amount'
        >;
        compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
        >;
      };
      merchandise: Pick<
        StorefrontAPI.ProductVariant,
        'id' | 'availableForSale' | 'requiresShipping' | 'title'
      > & {
        compareAtPrice?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
        >;
        price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
        image?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'url' | 'altText' | 'width' | 'height'
          >
        >;
        product: Pick<
          StorefrontAPI.Product,
          'handle' | 'title' | 'id' | 'vendor'
        >;
        selectedOptions: Array<
          Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
        >;
      };
      parentRelationship?: StorefrontAPI.Maybe<{
        parent: Pick<StorefrontAPI.CartLine, 'id'>;
      }>;
    }
  >;
};

export type CartApiQueryFragment = Pick<
  StorefrontAPI.Cart,
  'updatedAt' | 'id' | 'checkoutUrl' | 'totalQuantity' | 'note'
> & {
  appliedGiftCards: Array<
    Pick<StorefrontAPI.AppliedGiftCard, 'id' | 'lastCharacters'> & {
      amountUsed: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    }
  >;
  buyerIdentity: Pick<
    StorefrontAPI.CartBuyerIdentity,
    'countryCode' | 'email' | 'phone'
  > & {
    customer?: StorefrontAPI.Maybe<
      Pick<
        StorefrontAPI.Customer,
        'id' | 'email' | 'firstName' | 'lastName' | 'displayName'
      >
    >;
  };
  lines: {
    nodes: Array<
      | (Pick<StorefrontAPI.CartLine, 'id' | 'quantity'> & {
          attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
          cost: {
            totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
            amountPerQuantity: Pick<
              StorefrontAPI.MoneyV2,
              'currencyCode' | 'amount'
            >;
            compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
            >;
          };
          merchandise: Pick<
            StorefrontAPI.ProductVariant,
            'id' | 'availableForSale' | 'requiresShipping' | 'title'
          > & {
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
            >;
            price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
            image?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.Image,
                'id' | 'url' | 'altText' | 'width' | 'height'
              >
            >;
            product: Pick<
              StorefrontAPI.Product,
              'handle' | 'title' | 'id' | 'vendor'
            >;
            selectedOptions: Array<
              Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
            >;
          };
          parentRelationship?: StorefrontAPI.Maybe<{
            parent: Pick<StorefrontAPI.CartLine, 'id'>;
          }>;
        })
      | (Pick<StorefrontAPI.ComponentizableCartLine, 'id' | 'quantity'> & {
          attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
          cost: {
            totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
            amountPerQuantity: Pick<
              StorefrontAPI.MoneyV2,
              'currencyCode' | 'amount'
            >;
            compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
            >;
          };
          merchandise: Pick<
            StorefrontAPI.ProductVariant,
            'id' | 'availableForSale' | 'requiresShipping' | 'title'
          > & {
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
            >;
            price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
            image?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.Image,
                'id' | 'url' | 'altText' | 'width' | 'height'
              >
            >;
            product: Pick<
              StorefrontAPI.Product,
              'handle' | 'title' | 'id' | 'vendor'
            >;
            selectedOptions: Array<
              Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
            >;
          };
          lineComponents: Array<
            Pick<StorefrontAPI.CartLine, 'id' | 'quantity'> & {
              attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
              cost: {
                totalAmount: Pick<
                  StorefrontAPI.MoneyV2,
                  'currencyCode' | 'amount'
                >;
                amountPerQuantity: Pick<
                  StorefrontAPI.MoneyV2,
                  'currencyCode' | 'amount'
                >;
                compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
                >;
              };
              merchandise: Pick<
                StorefrontAPI.ProductVariant,
                'id' | 'availableForSale' | 'requiresShipping' | 'title'
              > & {
                compareAtPrice?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
                >;
                price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
                image?: StorefrontAPI.Maybe<
                  Pick<
                    StorefrontAPI.Image,
                    'id' | 'url' | 'altText' | 'width' | 'height'
                  >
                >;
                product: Pick<
                  StorefrontAPI.Product,
                  'handle' | 'title' | 'id' | 'vendor'
                >;
                selectedOptions: Array<
                  Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
                >;
              };
              parentRelationship?: StorefrontAPI.Maybe<{
                parent: Pick<StorefrontAPI.CartLine, 'id'>;
              }>;
            }
          >;
        })
    >;
  };
  cost: {
    subtotalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    totalDutyAmount?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
    >;
    totalTaxAmount?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
    >;
  };
  attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
  discountCodes: Array<
    Pick<StorefrontAPI.CartDiscountCode, 'code' | 'applicable'>
  >;
};

export type MenuItemFragment = Pick<
  StorefrontAPI.MenuItem,
  'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
> & {
  resource?: StorefrontAPI.Maybe<
    | {
        __typename:
          | 'Article'
          | 'Blog'
          | 'Metaobject'
          | 'Page'
          | 'Product'
          | 'ShopPolicy';
      }
    | ({__typename: 'Collection'} & Pick<
        StorefrontAPI.Collection,
        'handle' | 'title'
      > & {products: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>}})
  >;
};

export type ChildMenuItemFragment = Pick<
  StorefrontAPI.MenuItem,
  'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
> & {
  resource?: StorefrontAPI.Maybe<
    | {
        __typename:
          | 'Article'
          | 'Blog'
          | 'Metaobject'
          | 'Page'
          | 'Product'
          | 'ShopPolicy';
      }
    | ({__typename: 'Collection'} & Pick<
        StorefrontAPI.Collection,
        'handle' | 'title'
      > & {products: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>}})
  >;
};

export type ParentMenuItemFragment = Pick<
  StorefrontAPI.MenuItem,
  'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
> & {
  items: Array<
    Pick<
      StorefrontAPI.MenuItem,
      'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
    > & {
      resource?: StorefrontAPI.Maybe<
        | {
            __typename:
              | 'Article'
              | 'Blog'
              | 'Metaobject'
              | 'Page'
              | 'Product'
              | 'ShopPolicy';
          }
        | ({__typename: 'Collection'} & Pick<
            StorefrontAPI.Collection,
            'handle' | 'title'
          > & {products: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>}})
      >;
    }
  >;
  resource?: StorefrontAPI.Maybe<
    | {
        __typename:
          | 'Article'
          | 'Blog'
          | 'Metaobject'
          | 'Page'
          | 'Product'
          | 'ShopPolicy';
      }
    | ({__typename: 'Collection'} & Pick<
        StorefrontAPI.Collection,
        'handle' | 'title'
      > & {products: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>}})
  >;
};

export type MenuFragment = Pick<StorefrontAPI.Menu, 'id'> & {
  items: Array<
    Pick<
      StorefrontAPI.MenuItem,
      'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
    > & {
      items: Array<
        Pick<
          StorefrontAPI.MenuItem,
          'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
        > & {
          resource?: StorefrontAPI.Maybe<
            | {
                __typename:
                  | 'Article'
                  | 'Blog'
                  | 'Metaobject'
                  | 'Page'
                  | 'Product'
                  | 'ShopPolicy';
              }
            | ({__typename: 'Collection'} & Pick<
                StorefrontAPI.Collection,
                'handle' | 'title'
              > & {products: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>}})
          >;
        }
      >;
      resource?: StorefrontAPI.Maybe<
        | {
            __typename:
              | 'Article'
              | 'Blog'
              | 'Metaobject'
              | 'Page'
              | 'Product'
              | 'ShopPolicy';
          }
        | ({__typename: 'Collection'} & Pick<
            StorefrontAPI.Collection,
            'handle' | 'title'
          > & {products: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>}})
      >;
    }
  >;
};

export type ShopFragment = Pick<
  StorefrontAPI.Shop,
  'id' | 'name' | 'description'
> & {
  primaryDomain: Pick<StorefrontAPI.Domain, 'url'>;
  brand?: StorefrontAPI.Maybe<{
    logo?: StorefrontAPI.Maybe<{
      image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url'>>;
    }>;
  }>;
};

export type HeaderQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  headerMenuHandle: StorefrontAPI.Scalars['String']['input'];
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type HeaderQuery = {
  shop: Pick<StorefrontAPI.Shop, 'id' | 'name' | 'description'> & {
    primaryDomain: Pick<StorefrontAPI.Domain, 'url'>;
    brand?: StorefrontAPI.Maybe<{
      logo?: StorefrontAPI.Maybe<{
        image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url'>>;
      }>;
    }>;
  };
  menu?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Menu, 'id'> & {
      items: Array<
        Pick<
          StorefrontAPI.MenuItem,
          'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
        > & {
          items: Array<
            Pick<
              StorefrontAPI.MenuItem,
              'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
            > & {
              resource?: StorefrontAPI.Maybe<
                | {
                    __typename:
                      | 'Article'
                      | 'Blog'
                      | 'Metaobject'
                      | 'Page'
                      | 'Product'
                      | 'ShopPolicy';
                  }
                | ({__typename: 'Collection'} & Pick<
                    StorefrontAPI.Collection,
                    'handle' | 'title'
                  > & {
                      products: {
                        nodes: Array<Pick<StorefrontAPI.Product, 'id'>>;
                      };
                    })
              >;
            }
          >;
          resource?: StorefrontAPI.Maybe<
            | {
                __typename:
                  | 'Article'
                  | 'Blog'
                  | 'Metaobject'
                  | 'Page'
                  | 'Product'
                  | 'ShopPolicy';
              }
            | ({__typename: 'Collection'} & Pick<
                StorefrontAPI.Collection,
                'handle' | 'title'
              > & {products: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>}})
          >;
        }
      >;
    }
  >;
  chainsGroup1?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Menu, 'id'> & {
      items: Array<
        Pick<
          StorefrontAPI.MenuItem,
          'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
        > & {
          items: Array<
            Pick<
              StorefrontAPI.MenuItem,
              'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
            > & {
              resource?: StorefrontAPI.Maybe<
                | {
                    __typename:
                      | 'Article'
                      | 'Blog'
                      | 'Metaobject'
                      | 'Page'
                      | 'Product'
                      | 'ShopPolicy';
                  }
                | ({__typename: 'Collection'} & Pick<
                    StorefrontAPI.Collection,
                    'handle' | 'title'
                  > & {
                      products: {
                        nodes: Array<Pick<StorefrontAPI.Product, 'id'>>;
                      };
                    })
              >;
            }
          >;
          resource?: StorefrontAPI.Maybe<
            | {
                __typename:
                  | 'Article'
                  | 'Blog'
                  | 'Metaobject'
                  | 'Page'
                  | 'Product'
                  | 'ShopPolicy';
              }
            | ({__typename: 'Collection'} & Pick<
                StorefrontAPI.Collection,
                'handle' | 'title'
              > & {products: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>}})
          >;
        }
      >;
    }
  >;
  chainsGroup2?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Menu, 'id'> & {
      items: Array<
        Pick<
          StorefrontAPI.MenuItem,
          'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
        > & {
          items: Array<
            Pick<
              StorefrontAPI.MenuItem,
              'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
            > & {
              resource?: StorefrontAPI.Maybe<
                | {
                    __typename:
                      | 'Article'
                      | 'Blog'
                      | 'Metaobject'
                      | 'Page'
                      | 'Product'
                      | 'ShopPolicy';
                  }
                | ({__typename: 'Collection'} & Pick<
                    StorefrontAPI.Collection,
                    'handle' | 'title'
                  > & {
                      products: {
                        nodes: Array<Pick<StorefrontAPI.Product, 'id'>>;
                      };
                    })
              >;
            }
          >;
          resource?: StorefrontAPI.Maybe<
            | {
                __typename:
                  | 'Article'
                  | 'Blog'
                  | 'Metaobject'
                  | 'Page'
                  | 'Product'
                  | 'ShopPolicy';
              }
            | ({__typename: 'Collection'} & Pick<
                StorefrontAPI.Collection,
                'handle' | 'title'
              > & {products: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>}})
          >;
        }
      >;
    }
  >;
  chainsGroup3?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Menu, 'id'> & {
      items: Array<
        Pick<
          StorefrontAPI.MenuItem,
          'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
        > & {
          items: Array<
            Pick<
              StorefrontAPI.MenuItem,
              'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
            > & {
              resource?: StorefrontAPI.Maybe<
                | {
                    __typename:
                      | 'Article'
                      | 'Blog'
                      | 'Metaobject'
                      | 'Page'
                      | 'Product'
                      | 'ShopPolicy';
                  }
                | ({__typename: 'Collection'} & Pick<
                    StorefrontAPI.Collection,
                    'handle' | 'title'
                  > & {
                      products: {
                        nodes: Array<Pick<StorefrontAPI.Product, 'id'>>;
                      };
                    })
              >;
            }
          >;
          resource?: StorefrontAPI.Maybe<
            | {
                __typename:
                  | 'Article'
                  | 'Blog'
                  | 'Metaobject'
                  | 'Page'
                  | 'Product'
                  | 'ShopPolicy';
              }
            | ({__typename: 'Collection'} & Pick<
                StorefrontAPI.Collection,
                'handle' | 'title'
              > & {products: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>}})
          >;
        }
      >;
    }
  >;
  braceletsMenu?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Menu, 'id'> & {
      items: Array<
        Pick<
          StorefrontAPI.MenuItem,
          'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
        > & {
          items: Array<
            Pick<
              StorefrontAPI.MenuItem,
              'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
            > & {
              resource?: StorefrontAPI.Maybe<
                | {
                    __typename:
                      | 'Article'
                      | 'Blog'
                      | 'Metaobject'
                      | 'Page'
                      | 'Product'
                      | 'ShopPolicy';
                  }
                | ({__typename: 'Collection'} & Pick<
                    StorefrontAPI.Collection,
                    'handle' | 'title'
                  > & {
                      products: {
                        nodes: Array<Pick<StorefrontAPI.Product, 'id'>>;
                      };
                    })
              >;
            }
          >;
          resource?: StorefrontAPI.Maybe<
            | {
                __typename:
                  | 'Article'
                  | 'Blog'
                  | 'Metaobject'
                  | 'Page'
                  | 'Product'
                  | 'ShopPolicy';
              }
            | ({__typename: 'Collection'} & Pick<
                StorefrontAPI.Collection,
                'handle' | 'title'
              > & {products: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>}})
          >;
        }
      >;
    }
  >;
  earringsMenu?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Menu, 'id'> & {
      items: Array<
        Pick<
          StorefrontAPI.MenuItem,
          'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
        > & {
          items: Array<
            Pick<
              StorefrontAPI.MenuItem,
              'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
            > & {
              resource?: StorefrontAPI.Maybe<
                | {
                    __typename:
                      | 'Article'
                      | 'Blog'
                      | 'Metaobject'
                      | 'Page'
                      | 'Product'
                      | 'ShopPolicy';
                  }
                | ({__typename: 'Collection'} & Pick<
                    StorefrontAPI.Collection,
                    'handle' | 'title'
                  > & {
                      products: {
                        nodes: Array<Pick<StorefrontAPI.Product, 'id'>>;
                      };
                    })
              >;
            }
          >;
          resource?: StorefrontAPI.Maybe<
            | {
                __typename:
                  | 'Article'
                  | 'Blog'
                  | 'Metaobject'
                  | 'Page'
                  | 'Product'
                  | 'ShopPolicy';
              }
            | ({__typename: 'Collection'} & Pick<
                StorefrontAPI.Collection,
                'handle' | 'title'
              > & {products: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>}})
          >;
        }
      >;
    }
  >;
  pendantsMenu?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Menu, 'id'> & {
      items: Array<
        Pick<
          StorefrontAPI.MenuItem,
          'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
        > & {
          items: Array<
            Pick<
              StorefrontAPI.MenuItem,
              'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
            > & {
              resource?: StorefrontAPI.Maybe<
                | {
                    __typename:
                      | 'Article'
                      | 'Blog'
                      | 'Metaobject'
                      | 'Page'
                      | 'Product'
                      | 'ShopPolicy';
                  }
                | ({__typename: 'Collection'} & Pick<
                    StorefrontAPI.Collection,
                    'handle' | 'title'
                  > & {
                      products: {
                        nodes: Array<Pick<StorefrontAPI.Product, 'id'>>;
                      };
                    })
              >;
            }
          >;
          resource?: StorefrontAPI.Maybe<
            | {
                __typename:
                  | 'Article'
                  | 'Blog'
                  | 'Metaobject'
                  | 'Page'
                  | 'Product'
                  | 'ShopPolicy';
              }
            | ({__typename: 'Collection'} & Pick<
                StorefrontAPI.Collection,
                'handle' | 'title'
              > & {products: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>}})
          >;
        }
      >;
    }
  >;
  chainWithPendantMenu?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Menu, 'id'> & {
      items: Array<
        Pick<
          StorefrontAPI.MenuItem,
          'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
        > & {
          items: Array<
            Pick<
              StorefrontAPI.MenuItem,
              'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
            > & {
              resource?: StorefrontAPI.Maybe<
                | {
                    __typename:
                      | 'Article'
                      | 'Blog'
                      | 'Metaobject'
                      | 'Page'
                      | 'Product'
                      | 'ShopPolicy';
                  }
                | ({__typename: 'Collection'} & Pick<
                    StorefrontAPI.Collection,
                    'handle' | 'title'
                  > & {
                      products: {
                        nodes: Array<Pick<StorefrontAPI.Product, 'id'>>;
                      };
                    })
              >;
            }
          >;
          resource?: StorefrontAPI.Maybe<
            | {
                __typename:
                  | 'Article'
                  | 'Blog'
                  | 'Metaobject'
                  | 'Page'
                  | 'Product'
                  | 'ShopPolicy';
              }
            | ({__typename: 'Collection'} & Pick<
                StorefrontAPI.Collection,
                'handle' | 'title'
              > & {products: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>}})
          >;
        }
      >;
    }
  >;
  diamondMenu?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Menu, 'id'> & {
      items: Array<
        Pick<
          StorefrontAPI.MenuItem,
          'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
        > & {
          items: Array<
            Pick<
              StorefrontAPI.MenuItem,
              'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
            > & {
              resource?: StorefrontAPI.Maybe<
                | {
                    __typename:
                      | 'Article'
                      | 'Blog'
                      | 'Metaobject'
                      | 'Page'
                      | 'Product'
                      | 'ShopPolicy';
                  }
                | ({__typename: 'Collection'} & Pick<
                    StorefrontAPI.Collection,
                    'handle' | 'title'
                  > & {
                      products: {
                        nodes: Array<Pick<StorefrontAPI.Product, 'id'>>;
                      };
                    })
              >;
            }
          >;
          resource?: StorefrontAPI.Maybe<
            | {
                __typename:
                  | 'Article'
                  | 'Blog'
                  | 'Metaobject'
                  | 'Page'
                  | 'Product'
                  | 'ShopPolicy';
              }
            | ({__typename: 'Collection'} & Pick<
                StorefrontAPI.Collection,
                'handle' | 'title'
              > & {products: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>}})
          >;
        }
      >;
    }
  >;
  engagementRingsMenu?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Menu, 'id'> & {
      items: Array<
        Pick<
          StorefrontAPI.MenuItem,
          'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
        > & {
          items: Array<
            Pick<
              StorefrontAPI.MenuItem,
              'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
            > & {
              resource?: StorefrontAPI.Maybe<
                | {
                    __typename:
                      | 'Article'
                      | 'Blog'
                      | 'Metaobject'
                      | 'Page'
                      | 'Product'
                      | 'ShopPolicy';
                  }
                | ({__typename: 'Collection'} & Pick<
                    StorefrontAPI.Collection,
                    'handle' | 'title'
                  > & {
                      products: {
                        nodes: Array<Pick<StorefrontAPI.Product, 'id'>>;
                      };
                    })
              >;
            }
          >;
          resource?: StorefrontAPI.Maybe<
            | {
                __typename:
                  | 'Article'
                  | 'Blog'
                  | 'Metaobject'
                  | 'Page'
                  | 'Product'
                  | 'ShopPolicy';
              }
            | ({__typename: 'Collection'} & Pick<
                StorefrontAPI.Collection,
                'handle' | 'title'
              > & {products: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>}})
          >;
        }
      >;
    }
  >;
  ringsMenu?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Menu, 'id'> & {
      items: Array<
        Pick<
          StorefrontAPI.MenuItem,
          'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
        > & {
          items: Array<
            Pick<
              StorefrontAPI.MenuItem,
              'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
            > & {
              resource?: StorefrontAPI.Maybe<
                | {
                    __typename:
                      | 'Article'
                      | 'Blog'
                      | 'Metaobject'
                      | 'Page'
                      | 'Product'
                      | 'ShopPolicy';
                  }
                | ({__typename: 'Collection'} & Pick<
                    StorefrontAPI.Collection,
                    'handle' | 'title'
                  > & {
                      products: {
                        nodes: Array<Pick<StorefrontAPI.Product, 'id'>>;
                      };
                    })
              >;
            }
          >;
          resource?: StorefrontAPI.Maybe<
            | {
                __typename:
                  | 'Article'
                  | 'Blog'
                  | 'Metaobject'
                  | 'Page'
                  | 'Product'
                  | 'ShopPolicy';
              }
            | ({__typename: 'Collection'} & Pick<
                StorefrontAPI.Collection,
                'handle' | 'title'
              > & {products: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>}})
          >;
        }
      >;
    }
  >;
};

export type FooterQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  footerMenuHandle: StorefrontAPI.Scalars['String']['input'];
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type FooterQuery = {
  menu?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Menu, 'id'> & {
      items: Array<
        Pick<
          StorefrontAPI.MenuItem,
          'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
        > & {
          items: Array<
            Pick<
              StorefrontAPI.MenuItem,
              'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
            > & {
              resource?: StorefrontAPI.Maybe<
                | {
                    __typename:
                      | 'Article'
                      | 'Blog'
                      | 'Metaobject'
                      | 'Page'
                      | 'Product'
                      | 'ShopPolicy';
                  }
                | ({__typename: 'Collection'} & Pick<
                    StorefrontAPI.Collection,
                    'handle' | 'title'
                  > & {
                      products: {
                        nodes: Array<Pick<StorefrontAPI.Product, 'id'>>;
                      };
                    })
              >;
            }
          >;
          resource?: StorefrontAPI.Maybe<
            | {
                __typename:
                  | 'Article'
                  | 'Blog'
                  | 'Metaobject'
                  | 'Page'
                  | 'Product'
                  | 'ShopPolicy';
              }
            | ({__typename: 'Collection'} & Pick<
                StorefrontAPI.Collection,
                'handle' | 'title'
              > & {products: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>}})
          >;
        }
      >;
    }
  >;
};

export type MoneyProductItemFragment = Pick<
  StorefrontAPI.MoneyV2,
  'amount' | 'currencyCode'
>;

export type ProductItemFragment = Pick<
  StorefrontAPI.Product,
  'id' | 'handle' | 'title' | 'publishedAt' | 'productType' | 'tags'
> & {
  groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  category?: StorefrontAPI.Maybe<Pick<StorefrontAPI.TaxonomyCategory, 'name'>>;
  featuredImage?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Image, 'id' | 'altText' | 'url' | 'width' | 'height'>
  >;
  cardVideo: {
    nodes: Array<
      | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
      | Pick<StorefrontAPI.MediaImage, 'alt'>
      | Pick<StorefrontAPI.Model3d, 'alt'>
      | (Pick<StorefrontAPI.Video, 'alt'> & {
          sources: Array<
            Pick<StorefrontAPI.VideoSource, 'url' | 'mimeType' | 'height'>
          >;
        })
    >;
  };
  collections: {nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>};
  selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale' | 'sku'> & {
      price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
      compareAtPrice?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
      >;
    }
  >;
  priceRange: {
    minVariantPrice: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
    maxVariantPrice: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
  };
};

export type PromotionalCampaignsQueryVariables = StorefrontAPI.Exact<{
  [key: string]: never;
}>;

export type PromotionalCampaignsQuery = {
  metaobjects: {
    nodes: Array<
      Pick<StorefrontAPI.Metaobject, 'id'> & {
        fields: Array<
          Pick<StorefrontAPI.MetaobjectField, 'key' | 'value'> & {
            reference?: StorefrontAPI.Maybe<{
              image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url'>>;
            }>;
            references?: StorefrontAPI.Maybe<{
              nodes: Array<
                | Pick<StorefrontAPI.Collection, 'id'>
                | Pick<StorefrontAPI.Product, 'id'>
              >;
            }>;
          }
        >;
      }
    >;
  };
};

export type ShopPayInstallmentsQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type ShopPayInstallmentsQuery = {
  shop: {
    shopPayInstallmentsPricing?: StorefrontAPI.Maybe<{
      minPrice: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
      maxPrice: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
      financingPlans: Array<{
        minPrice: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
        maxPrice: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
        terms: Array<
          Pick<
            StorefrontAPI.ShopPayInstallmentsFinancingPlanTerm,
            'apr' | 'loanType'
          > & {
            installmentsCount?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Count, 'count'>
            >;
          }
        >;
      }>;
    }>;
  };
};

export type SitePoliciesQueryVariables = StorefrontAPI.Exact<{
  [key: string]: never;
}>;

export type SitePoliciesQuery = {
  metaobject?: StorefrontAPI.Maybe<{
    fields: Array<Pick<StorefrontAPI.MetaobjectField, 'key' | 'value'>>;
  }>;
};

export type ZeroPriceGuardQueryVariables = StorefrontAPI.Exact<{
  ids:
    | Array<StorefrontAPI.Scalars['ID']['input']>
    | StorefrontAPI.Scalars['ID']['input'];
}>;

export type ZeroPriceGuardQuery = {
  nodes: Array<
    StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ProductVariant, 'id'> & {
        price: Pick<StorefrontAPI.MoneyV2, 'amount'>;
      }
    >
  >;
};

export type LlmsProductsQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type LlmsProductsQuery = {
  products: {
    nodes: Array<
      Pick<StorefrontAPI.Product, 'handle' | 'title' | 'productType'> & {
        groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        category?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.TaxonomyCategory, 'name'>
        >;
        priceRange: {
          minVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
        };
      }
    >;
  };
};

export type StoreRobotsQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type StoreRobotsQuery = {shop: Pick<StorefrontAPI.Shop, 'id'>};

export type FeaturedCollectionFragment = Pick<
  StorefrontAPI.Collection,
  'id' | 'title' | 'handle'
> & {
  image?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
  >;
  products: {
    nodes: Array<
      Pick<
        StorefrontAPI.Product,
        'id' | 'title' | 'handle' | 'productType' | 'tags'
      > & {
        groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        priceRange: {
          minVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
        };
        featuredImage?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'url' | 'altText' | 'width' | 'height'
          >
        >;
        cardVideo: {
          nodes: Array<
            | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
            | Pick<StorefrontAPI.MediaImage, 'alt'>
            | Pick<StorefrontAPI.Model3d, 'alt'>
            | (Pick<StorefrontAPI.Video, 'alt'> & {
                sources: Array<
                  Pick<StorefrontAPI.VideoSource, 'url' | 'mimeType' | 'height'>
                >;
              })
          >;
        };
        collections: {
          nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
        };
        selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
            price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
            >;
          }
        >;
      }
    >;
  };
};

export type FeaturedCollectionQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type FeaturedCollectionQuery = {
  collection?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Collection, 'id' | 'title' | 'handle'> & {
      image?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
      >;
      products: {
        nodes: Array<
          Pick<
            StorefrontAPI.Product,
            'id' | 'title' | 'handle' | 'productType' | 'tags'
          > & {
            groupName?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Metafield, 'value'>
            >;
            priceRange: {
              minVariantPrice: Pick<
                StorefrontAPI.MoneyV2,
                'amount' | 'currencyCode'
              >;
            };
            featuredImage?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.Image,
                'id' | 'url' | 'altText' | 'width' | 'height'
              >
            >;
            cardVideo: {
              nodes: Array<
                | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
                | Pick<StorefrontAPI.MediaImage, 'alt'>
                | Pick<StorefrontAPI.Model3d, 'alt'>
                | (Pick<StorefrontAPI.Video, 'alt'> & {
                    sources: Array<
                      Pick<
                        StorefrontAPI.VideoSource,
                        'url' | 'mimeType' | 'height'
                      >
                    >;
                  })
              >;
            };
            collections: {
              nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
            };
            selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
                price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
                compareAtPrice?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
                >;
              }
            >;
          }
        >;
      };
    }
  >;
};

export type CategoryCollectionFragment = Pick<
  StorefrontAPI.Collection,
  'id' | 'title' | 'handle'
> & {image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url' | 'altText'>>};

export type ShopByCategoriesQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type ShopByCategoriesQuery = {
  rings?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Collection, 'id' | 'title' | 'handle'> & {
      image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url' | 'altText'>>;
    }
  >;
  chains?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Collection, 'id' | 'title' | 'handle'> & {
      image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url' | 'altText'>>;
    }
  >;
  bracelets?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Collection, 'id' | 'title' | 'handle'> & {
      image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url' | 'altText'>>;
    }
  >;
  earrings?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Collection, 'id' | 'title' | 'handle'> & {
      image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url' | 'altText'>>;
    }
  >;
  pendants?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Collection, 'id' | 'title' | 'handle'> & {
      image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url' | 'altText'>>;
    }
  >;
  necklaces?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Collection, 'id' | 'title' | 'handle'> & {
      image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url' | 'altText'>>;
    }
  >;
  charms?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Collection, 'id' | 'title' | 'handle'> & {
      image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url' | 'altText'>>;
    }
  >;
  diamond?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Collection, 'id' | 'title' | 'handle'> & {
      image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url' | 'altText'>>;
    }
  >;
  engagementRings?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Collection, 'id' | 'title' | 'handle'> & {
      image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url' | 'altText'>>;
    }
  >;
};

export type HeroSlideFragment = Pick<StorefrontAPI.Metaobject, 'handle'> & {
  fields: Array<
    Pick<StorefrontAPI.MetaobjectField, 'key' | 'value'> & {
      reference?: StorefrontAPI.Maybe<{
        image?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Image, 'url' | 'altText'>
        >;
      }>;
    }
  >;
};

export type HeroContentQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type HeroContentQuery = {
  desktop?: StorefrontAPI.Maybe<{
    fields: Array<
      Pick<StorefrontAPI.MetaobjectField, 'key'> & {
        references?: StorefrontAPI.Maybe<{
          nodes: Array<
            Pick<StorefrontAPI.Metaobject, 'handle'> & {
              fields: Array<
                Pick<StorefrontAPI.MetaobjectField, 'key' | 'value'> & {
                  reference?: StorefrontAPI.Maybe<{
                    image?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.Image, 'url' | 'altText'>
                    >;
                  }>;
                }
              >;
            }
          >;
        }>;
        reference?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metaobject, 'handle'> & {
            fields: Array<
              Pick<StorefrontAPI.MetaobjectField, 'key' | 'value'> & {
                reference?: StorefrontAPI.Maybe<{
                  image?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Image, 'url' | 'altText'>
                  >;
                }>;
              }
            >;
          }
        >;
      }
    >;
  }>;
  mobile?: StorefrontAPI.Maybe<{
    fields: Array<
      Pick<StorefrontAPI.MetaobjectField, 'key'> & {
        references?: StorefrontAPI.Maybe<{
          nodes: Array<
            Pick<StorefrontAPI.Metaobject, 'handle'> & {
              fields: Array<
                Pick<StorefrontAPI.MetaobjectField, 'key' | 'value'> & {
                  reference?: StorefrontAPI.Maybe<{
                    image?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.Image, 'url' | 'altText'>
                    >;
                  }>;
                }
              >;
            }
          >;
        }>;
        reference?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metaobject, 'handle'> & {
            fields: Array<
              Pick<StorefrontAPI.MetaobjectField, 'key' | 'value'> & {
                reference?: StorefrontAPI.Maybe<{
                  image?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Image, 'url' | 'altText'>
                  >;
                }>;
              }
            >;
          }
        >;
      }
    >;
  }>;
};

export type RecommendedProductFragment = Pick<
  StorefrontAPI.Product,
  'id' | 'title' | 'handle' | 'publishedAt' | 'productType' | 'tags'
> & {
  groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  category?: StorefrontAPI.Maybe<Pick<StorefrontAPI.TaxonomyCategory, 'name'>>;
  priceRange: {
    minVariantPrice: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
  };
  featuredImage?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
  >;
  cardVideo: {
    nodes: Array<
      | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
      | Pick<StorefrontAPI.MediaImage, 'alt'>
      | Pick<StorefrontAPI.Model3d, 'alt'>
      | (Pick<StorefrontAPI.Video, 'alt'> & {
          sources: Array<
            Pick<StorefrontAPI.VideoSource, 'url' | 'mimeType' | 'height'>
          >;
        })
    >;
  };
  collections: {nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>};
  selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
      price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
      compareAtPrice?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
      >;
    }
  >;
};

export type RecommendedProductsQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type RecommendedProductsQuery = {
  bracelets?: StorefrontAPI.Maybe<{
    products: {
      nodes: Array<
        Pick<
          StorefrontAPI.Product,
          'id' | 'title' | 'handle' | 'publishedAt' | 'productType' | 'tags'
        > & {
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          category?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.TaxonomyCategory, 'name'>
          >;
          priceRange: {
            minVariantPrice: Pick<
              StorefrontAPI.MoneyV2,
              'amount' | 'currencyCode'
            >;
          };
          featuredImage?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
          cardVideo: {
            nodes: Array<
              | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
              | Pick<StorefrontAPI.MediaImage, 'alt'>
              | Pick<StorefrontAPI.Model3d, 'alt'>
              | (Pick<StorefrontAPI.Video, 'alt'> & {
                  sources: Array<
                    Pick<
                      StorefrontAPI.VideoSource,
                      'url' | 'mimeType' | 'height'
                    >
                  >;
                })
            >;
          };
          collections: {
            nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
          };
          selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
            }
          >;
        }
      >;
    };
  }>;
  chains?: StorefrontAPI.Maybe<{
    products: {
      nodes: Array<
        Pick<
          StorefrontAPI.Product,
          'id' | 'title' | 'handle' | 'publishedAt' | 'productType' | 'tags'
        > & {
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          category?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.TaxonomyCategory, 'name'>
          >;
          priceRange: {
            minVariantPrice: Pick<
              StorefrontAPI.MoneyV2,
              'amount' | 'currencyCode'
            >;
          };
          featuredImage?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
          cardVideo: {
            nodes: Array<
              | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
              | Pick<StorefrontAPI.MediaImage, 'alt'>
              | Pick<StorefrontAPI.Model3d, 'alt'>
              | (Pick<StorefrontAPI.Video, 'alt'> & {
                  sources: Array<
                    Pick<
                      StorefrontAPI.VideoSource,
                      'url' | 'mimeType' | 'height'
                    >
                  >;
                })
            >;
          };
          collections: {
            nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
          };
          selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
            }
          >;
        }
      >;
    };
  }>;
  necklaces?: StorefrontAPI.Maybe<{
    products: {
      nodes: Array<
        Pick<
          StorefrontAPI.Product,
          'id' | 'title' | 'handle' | 'publishedAt' | 'productType' | 'tags'
        > & {
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          category?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.TaxonomyCategory, 'name'>
          >;
          priceRange: {
            minVariantPrice: Pick<
              StorefrontAPI.MoneyV2,
              'amount' | 'currencyCode'
            >;
          };
          featuredImage?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
          cardVideo: {
            nodes: Array<
              | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
              | Pick<StorefrontAPI.MediaImage, 'alt'>
              | Pick<StorefrontAPI.Model3d, 'alt'>
              | (Pick<StorefrontAPI.Video, 'alt'> & {
                  sources: Array<
                    Pick<
                      StorefrontAPI.VideoSource,
                      'url' | 'mimeType' | 'height'
                    >
                  >;
                })
            >;
          };
          collections: {
            nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
          };
          selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
            }
          >;
        }
      >;
    };
  }>;
  earrings?: StorefrontAPI.Maybe<{
    products: {
      nodes: Array<
        Pick<
          StorefrontAPI.Product,
          'id' | 'title' | 'handle' | 'publishedAt' | 'productType' | 'tags'
        > & {
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          category?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.TaxonomyCategory, 'name'>
          >;
          priceRange: {
            minVariantPrice: Pick<
              StorefrontAPI.MoneyV2,
              'amount' | 'currencyCode'
            >;
          };
          featuredImage?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
          cardVideo: {
            nodes: Array<
              | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
              | Pick<StorefrontAPI.MediaImage, 'alt'>
              | Pick<StorefrontAPI.Model3d, 'alt'>
              | (Pick<StorefrontAPI.Video, 'alt'> & {
                  sources: Array<
                    Pick<
                      StorefrontAPI.VideoSource,
                      'url' | 'mimeType' | 'height'
                    >
                  >;
                })
            >;
          };
          collections: {
            nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
          };
          selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
            }
          >;
        }
      >;
    };
  }>;
  pendants?: StorefrontAPI.Maybe<{
    products: {
      nodes: Array<
        Pick<
          StorefrontAPI.Product,
          'id' | 'title' | 'handle' | 'publishedAt' | 'productType' | 'tags'
        > & {
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          category?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.TaxonomyCategory, 'name'>
          >;
          priceRange: {
            minVariantPrice: Pick<
              StorefrontAPI.MoneyV2,
              'amount' | 'currencyCode'
            >;
          };
          featuredImage?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
          cardVideo: {
            nodes: Array<
              | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
              | Pick<StorefrontAPI.MediaImage, 'alt'>
              | Pick<StorefrontAPI.Model3d, 'alt'>
              | (Pick<StorefrontAPI.Video, 'alt'> & {
                  sources: Array<
                    Pick<
                      StorefrontAPI.VideoSource,
                      'url' | 'mimeType' | 'height'
                    >
                  >;
                })
            >;
          };
          collections: {
            nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
          };
          selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
            }
          >;
        }
      >;
    };
  }>;
  rings?: StorefrontAPI.Maybe<{
    products: {
      nodes: Array<
        Pick<
          StorefrontAPI.Product,
          'id' | 'title' | 'handle' | 'publishedAt' | 'productType' | 'tags'
        > & {
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          category?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.TaxonomyCategory, 'name'>
          >;
          priceRange: {
            minVariantPrice: Pick<
              StorefrontAPI.MoneyV2,
              'amount' | 'currencyCode'
            >;
          };
          featuredImage?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
          cardVideo: {
            nodes: Array<
              | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
              | Pick<StorefrontAPI.MediaImage, 'alt'>
              | Pick<StorefrontAPI.Model3d, 'alt'>
              | (Pick<StorefrontAPI.Video, 'alt'> & {
                  sources: Array<
                    Pick<
                      StorefrontAPI.VideoSource,
                      'url' | 'mimeType' | 'height'
                    >
                  >;
                })
            >;
          };
          collections: {
            nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
          };
          selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
            }
          >;
        }
      >;
    };
  }>;
};

export type BestSellingProductFragment = Pick<
  StorefrontAPI.Product,
  'id' | 'title' | 'handle' | 'publishedAt' | 'productType' | 'tags'
> & {
  groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  category?: StorefrontAPI.Maybe<Pick<StorefrontAPI.TaxonomyCategory, 'name'>>;
  priceRange: {
    minVariantPrice: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
  };
  featuredImage?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
  >;
  cardVideo: {
    nodes: Array<
      | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
      | Pick<StorefrontAPI.MediaImage, 'alt'>
      | Pick<StorefrontAPI.Model3d, 'alt'>
      | (Pick<StorefrontAPI.Video, 'alt'> & {
          sources: Array<
            Pick<StorefrontAPI.VideoSource, 'url' | 'mimeType' | 'height'>
          >;
        })
    >;
  };
  collections: {nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>};
  selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
      price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
      compareAtPrice?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
      >;
    }
  >;
};

export type BestSellingProductsQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type BestSellingProductsQuery = {
  collection?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Collection, 'handle'> & {
      products: {
        nodes: Array<
          Pick<
            StorefrontAPI.Product,
            'id' | 'title' | 'handle' | 'publishedAt' | 'productType' | 'tags'
          > & {
            groupName?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Metafield, 'value'>
            >;
            category?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.TaxonomyCategory, 'name'>
            >;
            priceRange: {
              minVariantPrice: Pick<
                StorefrontAPI.MoneyV2,
                'amount' | 'currencyCode'
              >;
            };
            featuredImage?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.Image,
                'id' | 'url' | 'altText' | 'width' | 'height'
              >
            >;
            cardVideo: {
              nodes: Array<
                | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
                | Pick<StorefrontAPI.MediaImage, 'alt'>
                | Pick<StorefrontAPI.Model3d, 'alt'>
                | (Pick<StorefrontAPI.Video, 'alt'> & {
                    sources: Array<
                      Pick<
                        StorefrontAPI.VideoSource,
                        'url' | 'mimeType' | 'height'
                      >
                    >;
                  })
              >;
            };
            collections: {
              nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
            };
            selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
                price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
                compareAtPrice?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
                >;
              }
            >;
          }
        >;
      };
    }
  >;
};

export type GenderArrivalProductFragment = Pick<
  StorefrontAPI.Product,
  'id' | 'title' | 'handle' | 'publishedAt' | 'productType' | 'tags'
> & {
  groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  category?: StorefrontAPI.Maybe<Pick<StorefrontAPI.TaxonomyCategory, 'name'>>;
  priceRange: {
    minVariantPrice: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
  };
  featuredImage?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
  >;
  cardVideo: {
    nodes: Array<
      | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
      | Pick<StorefrontAPI.MediaImage, 'alt'>
      | Pick<StorefrontAPI.Model3d, 'alt'>
      | (Pick<StorefrontAPI.Video, 'alt'> & {
          sources: Array<
            Pick<StorefrontAPI.VideoSource, 'url' | 'mimeType' | 'height'>
          >;
        })
    >;
  };
  collections: {nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>};
  selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
      price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
      compareAtPrice?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
      >;
    }
  >;
};

export type NewArrivalsByGenderQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type NewArrivalsByGenderQuery = {
  womens?: StorefrontAPI.Maybe<{
    products: {
      nodes: Array<
        Pick<
          StorefrontAPI.Product,
          'id' | 'title' | 'handle' | 'publishedAt' | 'productType' | 'tags'
        > & {
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          category?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.TaxonomyCategory, 'name'>
          >;
          priceRange: {
            minVariantPrice: Pick<
              StorefrontAPI.MoneyV2,
              'amount' | 'currencyCode'
            >;
          };
          featuredImage?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
          cardVideo: {
            nodes: Array<
              | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
              | Pick<StorefrontAPI.MediaImage, 'alt'>
              | Pick<StorefrontAPI.Model3d, 'alt'>
              | (Pick<StorefrontAPI.Video, 'alt'> & {
                  sources: Array<
                    Pick<
                      StorefrontAPI.VideoSource,
                      'url' | 'mimeType' | 'height'
                    >
                  >;
                })
            >;
          };
          collections: {
            nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
          };
          selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
            }
          >;
        }
      >;
    };
  }>;
  mens?: StorefrontAPI.Maybe<{
    products: {
      nodes: Array<
        Pick<
          StorefrontAPI.Product,
          'id' | 'title' | 'handle' | 'publishedAt' | 'productType' | 'tags'
        > & {
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          category?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.TaxonomyCategory, 'name'>
          >;
          priceRange: {
            minVariantPrice: Pick<
              StorefrontAPI.MoneyV2,
              'amount' | 'currencyCode'
            >;
          };
          featuredImage?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
          cardVideo: {
            nodes: Array<
              | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
              | Pick<StorefrontAPI.MediaImage, 'alt'>
              | Pick<StorefrontAPI.Model3d, 'alt'>
              | (Pick<StorefrontAPI.Video, 'alt'> & {
                  sources: Array<
                    Pick<
                      StorefrontAPI.VideoSource,
                      'url' | 'mimeType' | 'height'
                    >
                  >;
                })
            >;
          };
          collections: {
            nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
          };
          selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
            }
          >;
        }
      >;
    };
  }>;
};

export type HomeArticlesQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type HomeArticlesQuery = {
  articles: {
    nodes: Array<
      Pick<
        StorefrontAPI.Article,
        'id' | 'title' | 'handle' | 'excerpt' | 'publishedAt'
      > & {
        blog: Pick<StorefrontAPI.Blog, 'handle'>;
        image?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'altText' | 'url' | 'width' | 'height'
          >
        >;
      }
    >;
  };
};

export type CartBestSellersQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type CartBestSellersQuery = {
  collection?: StorefrontAPI.Maybe<{
    products: {
      nodes: Array<
        Pick<
          StorefrontAPI.Product,
          'id' | 'title' | 'handle' | 'vendor' | 'publishedAt' | 'productType'
        > & {
          category?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.TaxonomyCategory, 'name'>
          >;
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          priceRange: {
            minVariantPrice: Pick<
              StorefrontAPI.MoneyV2,
              'amount' | 'currencyCode'
            >;
          };
          featuredImage?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
          collections: {
            nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
          };
          selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
            }
          >;
        }
      >;
    };
  }>;
};

export type MenuTopEngagementRingsQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type MenuTopEngagementRingsQuery = {
  products: {
    nodes: Array<
      Pick<StorefrontAPI.Product, 'id' | 'title' | 'handle'> & {
        options: Array<
          Pick<StorefrontAPI.ProductOption, 'name'> & {
            optionValues: Array<Pick<StorefrontAPI.ProductOptionValue, 'name'>>;
          }
        >;
        featuredImage?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'url' | 'altText' | 'width' | 'height'
          >
        >;
        priceRange: {
          minVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
        };
        media: {
          nodes: Array<
            | Pick<StorefrontAPI.ExternalVideo, 'alt'>
            | (Pick<StorefrontAPI.MediaImage, 'alt'> & {
                image?: StorefrontAPI.Maybe<
                  Pick<
                    StorefrontAPI.Image,
                    'id' | 'url' | 'altText' | 'width' | 'height'
                  >
                >;
              })
            | Pick<StorefrontAPI.Model3d, 'alt'>
            | Pick<StorefrontAPI.Video, 'alt'>
          >;
        };
        variants: {
          nodes: Array<{
            selectedOptions: Array<
              Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
            >;
            price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
          }>;
        };
      }
    >;
  };
};

export type MenuTagProductsQueryVariables = StorefrontAPI.Exact<{
  q: StorefrontAPI.Scalars['String']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type MenuTagProductsQuery = {
  products: {
    nodes: Array<
      Pick<StorefrontAPI.Product, 'id' | 'title' | 'handle'> & {
        featuredImage?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'url' | 'altText' | 'width' | 'height'
          >
        >;
        priceRange: {
          minVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
        };
      }
    >;
  };
};

export type ProductNodeFragment = Pick<
  StorefrontAPI.Product,
  'id' | 'title' | 'handle' | 'tags'
> & {
  groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  collections: {nodes: Array<Pick<StorefrontAPI.Collection, 'handle'>>};
  selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
      price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
      compareAtPrice?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
      >;
    }
  >;
  variants: {
    nodes: Array<Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'>>;
  };
  priceRange: {
    minVariantPrice: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
  };
  featuredImage?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
  >;
};

export type CollectionProductsQueryVariables = StorefrontAPI.Exact<{
  q?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['String']['input']>;
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type CollectionProductsQuery = {
  products: {
    nodes: Array<
      Pick<StorefrontAPI.Product, 'id' | 'title' | 'handle' | 'tags'> & {
        groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        collections: {nodes: Array<Pick<StorefrontAPI.Collection, 'handle'>>};
        selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
            price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
            >;
          }
        >;
        variants: {
          nodes: Array<
            Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'>
          >;
        };
        priceRange: {
          minVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
        };
        featuredImage?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'url' | 'altText' | 'width' | 'height'
          >
        >;
      }
    >;
  };
};

export type MenuDisplayProductsQueryVariables = StorefrontAPI.Exact<{
  handle: StorefrontAPI.Scalars['String']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type MenuDisplayProductsQuery = {
  collection?: StorefrontAPI.Maybe<{
    products: {
      nodes: Array<
        Pick<StorefrontAPI.Product, 'id' | 'title' | 'handle'> & {
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          priceRange: {
            minVariantPrice: Pick<
              StorefrontAPI.MoneyV2,
              'amount' | 'currencyCode'
            >;
          };
          featuredImage?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
          collections: {nodes: Array<Pick<StorefrontAPI.Collection, 'handle'>>};
        }
      >;
    };
  }>;
};

export type CollectionByHandleQueryVariables = StorefrontAPI.Exact<{
  handle: StorefrontAPI.Scalars['String']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type CollectionByHandleQuery = {
  collection?: StorefrontAPI.Maybe<{
    image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url' | 'altText'>>;
    products: {
      nodes: Array<
        Pick<StorefrontAPI.Product, 'id' | 'title' | 'handle' | 'tags'> & {
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          collections: {nodes: Array<Pick<StorefrontAPI.Collection, 'handle'>>};
          selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
            }
          >;
          variants: {
            nodes: Array<
              Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'>
            >;
          };
          priceRange: {
            minVariantPrice: Pick<
              StorefrontAPI.MoneyV2,
              'amount' | 'currencyCode'
            >;
          };
          featuredImage?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
        }
      >;
    };
  }>;
};

export type RecentlyViewedQueryVariables = StorefrontAPI.Exact<{
  ids:
    | Array<StorefrontAPI.Scalars['ID']['input']>
    | StorefrontAPI.Scalars['ID']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type RecentlyViewedQuery = {
  nodes: Array<
    StorefrontAPI.Maybe<
      Pick<
        StorefrontAPI.Product,
        'id' | 'title' | 'handle' | 'publishedAt' | 'productType'
      > & {
        category?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.TaxonomyCategory, 'name'>
        >;
        priceRange: {
          minVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
        };
        featuredImage?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'url' | 'altText' | 'width' | 'height'
          >
        >;
        collections: {nodes: Array<Pick<StorefrontAPI.Collection, 'handle'>>};
        selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
            price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
            >;
          }
        >;
      }
    >
  >;
};

export type NewsletterSubscribeMutationVariables = StorefrontAPI.Exact<{
  input: StorefrontAPI.CustomerCreateInput;
}>;

export type NewsletterSubscribeMutation = {
  customerCreate?: StorefrontAPI.Maybe<{
    customer?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Customer, 'id'>>;
    customerUserErrors: Array<
      Pick<StorefrontAPI.CustomerUserError, 'code' | 'message'>
    >;
  }>;
};

export type ArticleQueryVariables = StorefrontAPI.Exact<{
  articleHandle: StorefrontAPI.Scalars['String']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type ArticleQuery = {
  blogs: {
    nodes: Array<
      Pick<StorefrontAPI.Blog, 'handle'> & {
        articleByHandle?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Article,
            'handle' | 'title' | 'contentHtml' | 'publishedAt' | 'tags'
          > & {
            author?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.ArticleAuthor, 'name'>
            >;
            image?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.Image,
                'id' | 'altText' | 'url' | 'width' | 'height'
              >
            >;
            seo?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Seo, 'description' | 'title'>
            >;
          }
        >;
      }
    >;
  };
};

export type GuideCollectionQueryVariables = StorefrontAPI.Exact<{
  handle: StorefrontAPI.Scalars['String']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type GuideCollectionQuery = {
  collection?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Collection, 'handle' | 'title'> & {
      products: {
        nodes: Array<
          Pick<
            StorefrontAPI.Product,
            'id' | 'handle' | 'title' | 'publishedAt' | 'productType' | 'tags'
          > & {
            groupName?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Metafield, 'value'>
            >;
            category?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.TaxonomyCategory, 'name'>
            >;
            featuredImage?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.Image,
                'id' | 'altText' | 'url' | 'width' | 'height'
              >
            >;
            cardVideo: {
              nodes: Array<
                | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
                | Pick<StorefrontAPI.MediaImage, 'alt'>
                | Pick<StorefrontAPI.Model3d, 'alt'>
                | (Pick<StorefrontAPI.Video, 'alt'> & {
                    sources: Array<
                      Pick<
                        StorefrontAPI.VideoSource,
                        'url' | 'mimeType' | 'height'
                      >
                    >;
                  })
              >;
            };
            collections: {
              nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
            };
            selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.ProductVariant,
                'id' | 'availableForSale' | 'sku'
              > & {
                price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
                compareAtPrice?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
                >;
              }
            >;
            priceRange: {
              minVariantPrice: Pick<
                StorefrontAPI.MoneyV2,
                'amount' | 'currencyCode'
              >;
              maxVariantPrice: Pick<
                StorefrontAPI.MoneyV2,
                'amount' | 'currencyCode'
              >;
            };
          }
        >;
      };
    }
  >;
};

export type ArticleUpdatedQueryVariables = StorefrontAPI.Exact<{
  [key: string]: never;
}>;

export type ArticleUpdatedQuery = {
  sitemap: {
    resources?: StorefrontAPI.Maybe<{
      items: Array<
        | Pick<StorefrontAPI.SitemapResource, 'handle' | 'updatedAt'>
        | Pick<StorefrontAPI.SitemapResourceMetaobject, 'handle' | 'updatedAt'>
      >;
    }>;
  };
};

export type BlogArticlesQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type BlogArticlesQuery = {
  blogs: {
    nodes: Array<
      Pick<StorefrontAPI.Blog, 'title' | 'handle'> & {
        seo?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Seo, 'title' | 'description'>
        >;
        articles: {
          nodes: Array<
            Pick<
              StorefrontAPI.Article,
              | 'contentHtml'
              | 'excerpt'
              | 'handle'
              | 'id'
              | 'publishedAt'
              | 'title'
            > & {
              author?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.ArticleAuthor, 'name'>
              >;
              image?: StorefrontAPI.Maybe<
                Pick<
                  StorefrontAPI.Image,
                  'id' | 'altText' | 'url' | 'width' | 'height'
                >
              >;
            }
          >;
        };
      }
    >;
  };
};

export type ArticleItemFragment = Pick<
  StorefrontAPI.Article,
  'contentHtml' | 'excerpt' | 'handle' | 'id' | 'publishedAt' | 'title'
> & {
  author?: StorefrontAPI.Maybe<Pick<StorefrontAPI.ArticleAuthor, 'name'>>;
  image?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Image, 'id' | 'altText' | 'url' | 'width' | 'height'>
  >;
};

export type ChristmasCollectionFragment = Pick<
  StorefrontAPI.Collection,
  'handle'
> & {
  image?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
  >;
};

export type ChristmasLandingQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type ChristmasLandingQuery = {
  engagement_rings?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Collection, 'handle'> & {
      image?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
      >;
    }
  >;
  top_engagement_rings: {
    nodes: Array<
      Pick<
        StorefrontAPI.Product,
        'id' | 'handle' | 'title' | 'publishedAt' | 'productType' | 'tags'
      > & {
        groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        category?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.TaxonomyCategory, 'name'>
        >;
        featuredImage?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'altText' | 'url' | 'width' | 'height'
          >
        >;
        cardVideo: {
          nodes: Array<
            | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
            | Pick<StorefrontAPI.MediaImage, 'alt'>
            | Pick<StorefrontAPI.Model3d, 'alt'>
            | (Pick<StorefrontAPI.Video, 'alt'> & {
                sources: Array<
                  Pick<StorefrontAPI.VideoSource, 'url' | 'mimeType' | 'height'>
                >;
              })
          >;
        };
        collections: {
          nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
        };
        selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.ProductVariant,
            'id' | 'availableForSale' | 'sku'
          > & {
            price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
            >;
          }
        >;
        priceRange: {
          minVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
          maxVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
        };
      }
    >;
  };
  rings?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Collection, 'handle'> & {
      image?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
      >;
    }
  >;
  top_rings: {
    nodes: Array<
      Pick<
        StorefrontAPI.Product,
        'id' | 'handle' | 'title' | 'publishedAt' | 'productType' | 'tags'
      > & {
        groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        category?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.TaxonomyCategory, 'name'>
        >;
        featuredImage?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'altText' | 'url' | 'width' | 'height'
          >
        >;
        cardVideo: {
          nodes: Array<
            | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
            | Pick<StorefrontAPI.MediaImage, 'alt'>
            | Pick<StorefrontAPI.Model3d, 'alt'>
            | (Pick<StorefrontAPI.Video, 'alt'> & {
                sources: Array<
                  Pick<StorefrontAPI.VideoSource, 'url' | 'mimeType' | 'height'>
                >;
              })
          >;
        };
        collections: {
          nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
        };
        selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.ProductVariant,
            'id' | 'availableForSale' | 'sku'
          > & {
            price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
            >;
          }
        >;
        priceRange: {
          minVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
          maxVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
        };
      }
    >;
  };
  chains?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Collection, 'handle'> & {
      image?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
      >;
    }
  >;
  top_chains: {
    nodes: Array<
      Pick<
        StorefrontAPI.Product,
        'id' | 'handle' | 'title' | 'publishedAt' | 'productType' | 'tags'
      > & {
        groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        category?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.TaxonomyCategory, 'name'>
        >;
        featuredImage?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'altText' | 'url' | 'width' | 'height'
          >
        >;
        cardVideo: {
          nodes: Array<
            | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
            | Pick<StorefrontAPI.MediaImage, 'alt'>
            | Pick<StorefrontAPI.Model3d, 'alt'>
            | (Pick<StorefrontAPI.Video, 'alt'> & {
                sources: Array<
                  Pick<StorefrontAPI.VideoSource, 'url' | 'mimeType' | 'height'>
                >;
              })
          >;
        };
        collections: {
          nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
        };
        selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.ProductVariant,
            'id' | 'availableForSale' | 'sku'
          > & {
            price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
            >;
          }
        >;
        priceRange: {
          minVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
          maxVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
        };
      }
    >;
  };
  pendants?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Collection, 'handle'> & {
      image?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
      >;
    }
  >;
  top_pendants: {
    nodes: Array<
      Pick<
        StorefrontAPI.Product,
        'id' | 'handle' | 'title' | 'publishedAt' | 'productType' | 'tags'
      > & {
        groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        category?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.TaxonomyCategory, 'name'>
        >;
        featuredImage?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'altText' | 'url' | 'width' | 'height'
          >
        >;
        cardVideo: {
          nodes: Array<
            | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
            | Pick<StorefrontAPI.MediaImage, 'alt'>
            | Pick<StorefrontAPI.Model3d, 'alt'>
            | (Pick<StorefrontAPI.Video, 'alt'> & {
                sources: Array<
                  Pick<StorefrontAPI.VideoSource, 'url' | 'mimeType' | 'height'>
                >;
              })
          >;
        };
        collections: {
          nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
        };
        selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.ProductVariant,
            'id' | 'availableForSale' | 'sku'
          > & {
            price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
            >;
          }
        >;
        priceRange: {
          minVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
          maxVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
        };
      }
    >;
  };
  earrings?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Collection, 'handle'> & {
      image?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
      >;
    }
  >;
  top_earrings: {
    nodes: Array<
      Pick<
        StorefrontAPI.Product,
        'id' | 'handle' | 'title' | 'publishedAt' | 'productType' | 'tags'
      > & {
        groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        category?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.TaxonomyCategory, 'name'>
        >;
        featuredImage?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'altText' | 'url' | 'width' | 'height'
          >
        >;
        cardVideo: {
          nodes: Array<
            | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
            | Pick<StorefrontAPI.MediaImage, 'alt'>
            | Pick<StorefrontAPI.Model3d, 'alt'>
            | (Pick<StorefrontAPI.Video, 'alt'> & {
                sources: Array<
                  Pick<StorefrontAPI.VideoSource, 'url' | 'mimeType' | 'height'>
                >;
              })
          >;
        };
        collections: {
          nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
        };
        selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.ProductVariant,
            'id' | 'availableForSale' | 'sku'
          > & {
            price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
            >;
          }
        >;
        priceRange: {
          minVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
          maxVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
        };
      }
    >;
  };
  bracelets?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Collection, 'handle'> & {
      image?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
      >;
    }
  >;
  top_bracelets: {
    nodes: Array<
      Pick<
        StorefrontAPI.Product,
        'id' | 'handle' | 'title' | 'publishedAt' | 'productType' | 'tags'
      > & {
        groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        category?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.TaxonomyCategory, 'name'>
        >;
        featuredImage?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'altText' | 'url' | 'width' | 'height'
          >
        >;
        cardVideo: {
          nodes: Array<
            | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
            | Pick<StorefrontAPI.MediaImage, 'alt'>
            | Pick<StorefrontAPI.Model3d, 'alt'>
            | (Pick<StorefrontAPI.Video, 'alt'> & {
                sources: Array<
                  Pick<StorefrontAPI.VideoSource, 'url' | 'mimeType' | 'height'>
                >;
              })
          >;
        };
        collections: {
          nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
        };
        selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.ProductVariant,
            'id' | 'availableForSale' | 'sku'
          > & {
            price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
            >;
          }
        >;
        priceRange: {
          minVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
          maxVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
        };
      }
    >;
  };
  diamond?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Collection, 'handle'> & {
      image?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
      >;
    }
  >;
  top_diamond: {
    nodes: Array<
      Pick<
        StorefrontAPI.Product,
        'id' | 'handle' | 'title' | 'publishedAt' | 'productType' | 'tags'
      > & {
        groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        category?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.TaxonomyCategory, 'name'>
        >;
        featuredImage?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'altText' | 'url' | 'width' | 'height'
          >
        >;
        cardVideo: {
          nodes: Array<
            | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
            | Pick<StorefrontAPI.MediaImage, 'alt'>
            | Pick<StorefrontAPI.Model3d, 'alt'>
            | (Pick<StorefrontAPI.Video, 'alt'> & {
                sources: Array<
                  Pick<StorefrontAPI.VideoSource, 'url' | 'mimeType' | 'height'>
                >;
              })
          >;
        };
        collections: {
          nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
        };
        selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.ProductVariant,
            'id' | 'availableForSale' | 'sku'
          > & {
            price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
            >;
          }
        >;
        priceRange: {
          minVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
          maxVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
        };
      }
    >;
  };
};

export type CollectionContentFragment = {
  collectionFaqs?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Metafield, 'value'> & {
      reference?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metaobject, 'handle'> & {
          fields: Array<Pick<StorefrontAPI.MetaobjectField, 'key' | 'value'>>;
        }
      >;
    }
  >;
};

export type MenuHandlesFragment = {
  items: Array<Pick<StorefrontAPI.MenuItem, 'url'>>;
};

export type CategoryMenusQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type CategoryMenusQuery = {
  chainsGroup1?: StorefrontAPI.Maybe<{
    items: Array<Pick<StorefrontAPI.MenuItem, 'url'>>;
  }>;
  chainsGroup2?: StorefrontAPI.Maybe<{
    items: Array<Pick<StorefrontAPI.MenuItem, 'url'>>;
  }>;
  chainsGroup3?: StorefrontAPI.Maybe<{
    items: Array<Pick<StorefrontAPI.MenuItem, 'url'>>;
  }>;
  braceletsMenu?: StorefrontAPI.Maybe<{
    items: Array<Pick<StorefrontAPI.MenuItem, 'url'>>;
  }>;
  earringsMenu?: StorefrontAPI.Maybe<{
    items: Array<Pick<StorefrontAPI.MenuItem, 'url'>>;
  }>;
  pendantsMenu?: StorefrontAPI.Maybe<{
    items: Array<Pick<StorefrontAPI.MenuItem, 'url'>>;
  }>;
  chainWithPendantMenu?: StorefrontAPI.Maybe<{
    items: Array<Pick<StorefrontAPI.MenuItem, 'url'>>;
  }>;
  diamondMenu?: StorefrontAPI.Maybe<{
    items: Array<Pick<StorefrontAPI.MenuItem, 'url'>>;
  }>;
  engagementRingsMenu?: StorefrontAPI.Maybe<{
    items: Array<Pick<StorefrontAPI.MenuItem, 'url'>>;
  }>;
  ringsMenu?: StorefrontAPI.Maybe<{
    items: Array<Pick<StorefrontAPI.MenuItem, 'url'>>;
  }>;
};

export type ParentCollectionContentQueryVariables = StorefrontAPI.Exact<{
  handle: StorefrontAPI.Scalars['String']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type ParentCollectionContentQuery = {
  collection?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Collection, 'handle'> & {
      collectionFaqs?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'> & {
          reference?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metaobject, 'handle'> & {
              fields: Array<
                Pick<StorefrontAPI.MetaobjectField, 'key' | 'value'>
              >;
            }
          >;
        }
      >;
    }
  >;
};

export type CollectionFacetIndexQueryVariables = StorefrontAPI.Exact<{
  handle: StorefrontAPI.Scalars['String']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  filters?: StorefrontAPI.InputMaybe<
    Array<StorefrontAPI.ProductFilter> | StorefrontAPI.ProductFilter
  >;
  sortKey?: StorefrontAPI.InputMaybe<StorefrontAPI.ProductCollectionSortKeys>;
  reverse?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['Boolean']['input']>;
  after?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['String']['input']>;
}>;

export type CollectionFacetIndexQuery = {
  collection?: StorefrontAPI.Maybe<{
    products: {
      nodes: Array<
        Pick<StorefrontAPI.Product, 'id' | 'handle' | 'title' | 'tags'> & {
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          options: Array<
            Pick<StorefrontAPI.ProductOption, 'name'> & {
              optionValues: Array<
                Pick<StorefrontAPI.ProductOptionValue, 'name'>
              >;
            }
          >;
          collections: {nodes: Array<Pick<StorefrontAPI.Collection, 'handle'>>};
        }
      >;
      pageInfo: Pick<StorefrontAPI.PageInfo, 'hasNextPage' | 'endCursor'>;
    };
  }>;
};

export type CollectionProductsPageQueryVariables = StorefrontAPI.Exact<{
  handle: StorefrontAPI.Scalars['String']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  filters?: StorefrontAPI.InputMaybe<
    Array<StorefrontAPI.ProductFilter> | StorefrontAPI.ProductFilter
  >;
  sortKey?: StorefrontAPI.InputMaybe<StorefrontAPI.ProductCollectionSortKeys>;
  reverse?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['Boolean']['input']>;
  first?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['Int']['input']>;
  after?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['String']['input']>;
}>;

export type CollectionProductsPageQuery = {
  collection?: StorefrontAPI.Maybe<{
    products: {
      nodes: Array<
        Pick<
          StorefrontAPI.Product,
          'id' | 'handle' | 'title' | 'publishedAt' | 'productType' | 'tags'
        > & {
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          category?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.TaxonomyCategory, 'name'>
          >;
          featuredImage?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'altText' | 'url' | 'width' | 'height'
            >
          >;
          cardVideo: {
            nodes: Array<
              | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
              | Pick<StorefrontAPI.MediaImage, 'alt'>
              | Pick<StorefrontAPI.Model3d, 'alt'>
              | (Pick<StorefrontAPI.Video, 'alt'> & {
                  sources: Array<
                    Pick<
                      StorefrontAPI.VideoSource,
                      'url' | 'mimeType' | 'height'
                    >
                  >;
                })
            >;
          };
          collections: {
            nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
          };
          selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.ProductVariant,
              'id' | 'availableForSale' | 'sku'
            > & {
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
            }
          >;
          priceRange: {
            minVariantPrice: Pick<
              StorefrontAPI.MoneyV2,
              'amount' | 'currencyCode'
            >;
            maxVariantPrice: Pick<
              StorefrontAPI.MoneyV2,
              'amount' | 'currencyCode'
            >;
          };
        }
      >;
      pageInfo: Pick<
        StorefrontAPI.PageInfo,
        'hasPreviousPage' | 'hasNextPage' | 'endCursor' | 'startCursor'
      >;
    };
  }>;
};

export type CollectionQueryVariables = StorefrontAPI.Exact<{
  handle: StorefrontAPI.Scalars['String']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  filters?: StorefrontAPI.InputMaybe<
    Array<StorefrontAPI.ProductFilter> | StorefrontAPI.ProductFilter
  >;
  sortKey?: StorefrontAPI.InputMaybe<StorefrontAPI.ProductCollectionSortKeys>;
  reverse?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['Boolean']['input']>;
  first?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['Int']['input']>;
  last?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['Int']['input']>;
  after?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['String']['input']>;
}>;

export type CollectionQuery = {
  collection?: StorefrontAPI.Maybe<
    Pick<
      StorefrontAPI.Collection,
      'id' | 'handle' | 'title' | 'description' | 'descriptionHtml'
    > & {
      seo: Pick<StorefrontAPI.Seo, 'title' | 'description'>;
      image?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Image, 'url' | 'altText' | 'width' | 'height'>
      >;
      products: {
        filters: Array<
          Pick<StorefrontAPI.Filter, 'id' | 'label' | 'type'> & {
            values: Array<
              Pick<
                StorefrontAPI.FilterValue,
                'id' | 'label' | 'count' | 'input'
              >
            >;
          }
        >;
        nodes: Array<
          Pick<
            StorefrontAPI.Product,
            'id' | 'handle' | 'title' | 'publishedAt' | 'productType' | 'tags'
          > & {
            groupName?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Metafield, 'value'>
            >;
            category?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.TaxonomyCategory, 'name'>
            >;
            featuredImage?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.Image,
                'id' | 'altText' | 'url' | 'width' | 'height'
              >
            >;
            cardVideo: {
              nodes: Array<
                | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
                | Pick<StorefrontAPI.MediaImage, 'alt'>
                | Pick<StorefrontAPI.Model3d, 'alt'>
                | (Pick<StorefrontAPI.Video, 'alt'> & {
                    sources: Array<
                      Pick<
                        StorefrontAPI.VideoSource,
                        'url' | 'mimeType' | 'height'
                      >
                    >;
                  })
              >;
            };
            collections: {
              nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
            };
            selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.ProductVariant,
                'id' | 'availableForSale' | 'sku'
              > & {
                price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
                compareAtPrice?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
                >;
              }
            >;
            priceRange: {
              minVariantPrice: Pick<
                StorefrontAPI.MoneyV2,
                'amount' | 'currencyCode'
              >;
              maxVariantPrice: Pick<
                StorefrontAPI.MoneyV2,
                'amount' | 'currencyCode'
              >;
            };
          }
        >;
        pageInfo: Pick<
          StorefrontAPI.PageInfo,
          'hasPreviousPage' | 'hasNextPage' | 'endCursor' | 'startCursor'
        >;
      };
      bestSelling: {
        nodes: Array<
          Pick<
            StorefrontAPI.Product,
            'id' | 'handle' | 'title' | 'publishedAt' | 'productType' | 'tags'
          > & {
            groupName?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Metafield, 'value'>
            >;
            category?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.TaxonomyCategory, 'name'>
            >;
            featuredImage?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.Image,
                'id' | 'altText' | 'url' | 'width' | 'height'
              >
            >;
            cardVideo: {
              nodes: Array<
                | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
                | Pick<StorefrontAPI.MediaImage, 'alt'>
                | Pick<StorefrontAPI.Model3d, 'alt'>
                | (Pick<StorefrontAPI.Video, 'alt'> & {
                    sources: Array<
                      Pick<
                        StorefrontAPI.VideoSource,
                        'url' | 'mimeType' | 'height'
                      >
                    >;
                  })
              >;
            };
            collections: {
              nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
            };
            selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.ProductVariant,
                'id' | 'availableForSale' | 'sku'
              > & {
                price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
                compareAtPrice?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
                >;
              }
            >;
            priceRange: {
              minVariantPrice: Pick<
                StorefrontAPI.MoneyV2,
                'amount' | 'currencyCode'
              >;
              maxVariantPrice: Pick<
                StorefrontAPI.MoneyV2,
                'amount' | 'currencyCode'
              >;
            };
          }
        >;
      };
      collectionFaqs?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'> & {
          reference?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metaobject, 'handle'> & {
              fields: Array<
                Pick<StorefrontAPI.MetaobjectField, 'key' | 'value'>
              >;
            }
          >;
        }
      >;
    }
  >;
};

export type CollectionTreeNodeFragment = Pick<
  StorefrontAPI.Collection,
  'id' | 'title' | 'handle'
> & {
  image?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
  >;
  products: {
    nodes: Array<{
      featuredImage?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
      >;
    }>;
  };
};

export type CollectionTreeBranchQueryVariables = StorefrontAPI.Exact<{
  handle: StorefrontAPI.Scalars['String']['input'];
  childIds:
    | Array<StorefrontAPI.Scalars['ID']['input']>
    | StorefrontAPI.Scalars['ID']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type CollectionTreeBranchQuery = {
  collection?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Collection, 'id' | 'title' | 'handle'> & {
      image?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
      >;
      products: {
        nodes: Array<{
          featuredImage?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
        }>;
      };
    }
  >;
  nodes: Array<
    StorefrontAPI.Maybe<
      | {
          __typename:
            | 'AppliedGiftCard'
            | 'Article'
            | 'Blog'
            | 'Cart'
            | 'CartLine'
            | 'Comment'
            | 'Company'
            | 'CompanyContact'
            | 'CompanyLocation'
            | 'ComponentizableCartLine'
            | 'ExternalVideo'
            | 'GenericFile'
            | 'Location'
            | 'MailingAddress'
            | 'Market'
            | 'MediaImage'
            | 'MediaPresentation'
            | 'Menu'
            | 'MenuItem'
            | 'Metafield';
        }
      | {
          __typename:
            | 'Metaobject'
            | 'Model3d'
            | 'Order'
            | 'Page'
            | 'Product'
            | 'ProductOption'
            | 'ProductOptionValue'
            | 'ProductVariant'
            | 'Shop'
            | 'ShopPayInstallmentsFinancingPlan'
            | 'ShopPayInstallmentsFinancingPlanTerm'
            | 'ShopPayInstallmentsProductVariantPricing'
            | 'ShopPolicy'
            | 'TaxonomyCategory'
            | 'UrlRedirect'
            | 'Video';
        }
      | ({__typename: 'Collection'} & Pick<
          StorefrontAPI.Collection,
          'id' | 'title' | 'handle'
        > & {
            image?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.Image,
                'id' | 'url' | 'altText' | 'width' | 'height'
              >
            >;
            products: {
              nodes: Array<{
                featuredImage?: StorefrontAPI.Maybe<
                  Pick<
                    StorefrontAPI.Image,
                    'id' | 'url' | 'altText' | 'width' | 'height'
                  >
                >;
              }>;
            };
          })
    >
  >;
};

export type PageQueryVariables = StorefrontAPI.Exact<{
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  handle: StorefrontAPI.Scalars['String']['input'];
}>;

export type PageQuery = {
  page?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Page, 'handle' | 'id' | 'title' | 'body'> & {
      seo?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Seo, 'description' | 'title'>
      >;
    }
  >;
};

export type PolicyFragment = Pick<
  StorefrontAPI.ShopPolicy,
  'body' | 'handle' | 'id' | 'title' | 'url'
>;

export type PolicyQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  privacyPolicy: StorefrontAPI.Scalars['Boolean']['input'];
  refundPolicy: StorefrontAPI.Scalars['Boolean']['input'];
  shippingPolicy: StorefrontAPI.Scalars['Boolean']['input'];
  termsOfService: StorefrontAPI.Scalars['Boolean']['input'];
}>;

export type PolicyQuery = {
  shop: {
    privacyPolicy?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicy, 'body' | 'handle' | 'id' | 'title' | 'url'>
    >;
    shippingPolicy?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicy, 'body' | 'handle' | 'id' | 'title' | 'url'>
    >;
    termsOfService?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicy, 'body' | 'handle' | 'id' | 'title' | 'url'>
    >;
    refundPolicy?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicy, 'body' | 'handle' | 'id' | 'title' | 'url'>
    >;
  };
};

export type ProductVariantFragment = Pick<
  StorefrontAPI.ProductVariant,
  'availableForSale' | 'id' | 'sku' | 'title' | 'weight' | 'weightUnit'
> & {
  compareAtPrice?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
  >;
  image?: StorefrontAPI.Maybe<
    {__typename: 'Image'} & Pick<
      StorefrontAPI.Image,
      'id' | 'url' | 'altText' | 'width' | 'height'
    >
  >;
  price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
  product: Pick<StorefrontAPI.Product, 'title' | 'handle'>;
  selectedOptions: Array<Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>>;
  unitPrice?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
  >;
  stoneOriginType?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  centerStoneWeight?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Metafield, 'value'>
  >;
  totalStoneWeight?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Metafield, 'value'>
  >;
  dimensions?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  certificateReport?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Metafield, 'value'>
  >;
  soldAs?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
};

export type ProductFragment = Pick<
  StorefrontAPI.Product,
  | 'id'
  | 'title'
  | 'vendor'
  | 'handle'
  | 'productType'
  | 'tags'
  | 'descriptionHtml'
  | 'description'
  | 'publishedAt'
  | 'encodedVariantExistence'
  | 'encodedVariantAvailability'
> & {
  collections: {nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>};
  category?: StorefrontAPI.Maybe<Pick<StorefrontAPI.TaxonomyCategory, 'name'>>;
  faqs?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  variantLabel?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  variantName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  stoneOriginType?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  centerStoneWeight?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Metafield, 'value'>
  >;
  totalStoneWeight?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Metafield, 'value'>
  >;
  dimensions?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  certificateReport?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Metafield, 'value'>
  >;
  soldAs?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  variantGroup?: StorefrontAPI.Maybe<{
    references?: StorefrontAPI.Maybe<{
      nodes: Array<
        Pick<StorefrontAPI.Product, 'handle' | 'availableForSale'> & {
          variantName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
        }
      >;
    }>;
  }>;
  media: {
    nodes: Array<
      | ({__typename: 'ExternalVideo'} & Pick<
          StorefrontAPI.ExternalVideo,
          'embedUrl' | 'id' | 'alt' | 'mediaContentType'
        > & {
            previewImage?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Image, 'url'>
            >;
          })
      | ({__typename: 'MediaImage'} & Pick<
          StorefrontAPI.MediaImage,
          'id' | 'alt' | 'mediaContentType'
        > & {
            image?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.Image,
                'id' | 'url' | 'altText' | 'width' | 'height'
              >
            >;
            previewImage?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Image, 'url'>
            >;
          })
      | ({__typename: 'Model3d'} & Pick<
          StorefrontAPI.Model3d,
          'id' | 'alt' | 'mediaContentType'
        > & {
            previewImage?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Image, 'url'>
            >;
          })
      | ({__typename: 'Video'} & Pick<
          StorefrontAPI.Video,
          'id' | 'alt' | 'mediaContentType'
        > & {
            sources: Array<Pick<StorefrontAPI.VideoSource, 'url' | 'mimeType'>>;
            previewImage?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Image, 'url'>
            >;
          })
    >;
  };
  options: Array<
    Pick<StorefrontAPI.ProductOption, 'name'> & {
      optionValues: Array<
        Pick<StorefrontAPI.ProductOptionValue, 'name'> & {
          firstSelectableVariant?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.ProductVariant,
              | 'availableForSale'
              | 'id'
              | 'sku'
              | 'title'
              | 'weight'
              | 'weightUnit'
            > & {
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
              image?: StorefrontAPI.Maybe<
                {__typename: 'Image'} & Pick<
                  StorefrontAPI.Image,
                  'id' | 'url' | 'altText' | 'width' | 'height'
                >
              >;
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              product: Pick<StorefrontAPI.Product, 'title' | 'handle'>;
              selectedOptions: Array<
                Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
              >;
              unitPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
              stoneOriginType?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              centerStoneWeight?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              totalStoneWeight?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              dimensions?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              certificateReport?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
              soldAs?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
            }
          >;
          swatch?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ProductOptionValueSwatch, 'color'> & {
              image?: StorefrontAPI.Maybe<{
                previewImage?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Image, 'url'>
                >;
              }>;
            }
          >;
        }
      >;
    }
  >;
  selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
    Pick<
      StorefrontAPI.ProductVariant,
      'availableForSale' | 'id' | 'sku' | 'title' | 'weight' | 'weightUnit'
    > & {
      compareAtPrice?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
      >;
      image?: StorefrontAPI.Maybe<
        {__typename: 'Image'} & Pick<
          StorefrontAPI.Image,
          'id' | 'url' | 'altText' | 'width' | 'height'
        >
      >;
      price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
      product: Pick<StorefrontAPI.Product, 'title' | 'handle'>;
      selectedOptions: Array<
        Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
      >;
      unitPrice?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
      >;
      stoneOriginType?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      centerStoneWeight?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      totalStoneWeight?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      dimensions?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      certificateReport?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      soldAs?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
    }
  >;
  adjacentVariants: Array<
    Pick<
      StorefrontAPI.ProductVariant,
      'availableForSale' | 'id' | 'sku' | 'title' | 'weight' | 'weightUnit'
    > & {
      compareAtPrice?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
      >;
      image?: StorefrontAPI.Maybe<
        {__typename: 'Image'} & Pick<
          StorefrontAPI.Image,
          'id' | 'url' | 'altText' | 'width' | 'height'
        >
      >;
      price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
      product: Pick<StorefrontAPI.Product, 'title' | 'handle'>;
      selectedOptions: Array<
        Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
      >;
      unitPrice?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
      >;
      stoneOriginType?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      centerStoneWeight?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      totalStoneWeight?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      dimensions?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      certificateReport?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      soldAs?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
    }
  >;
  seo: Pick<StorefrontAPI.Seo, 'description' | 'title'>;
};

export type ProductQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  handle: StorefrontAPI.Scalars['String']['input'];
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  selectedOptions:
    | Array<StorefrontAPI.SelectedOptionInput>
    | StorefrontAPI.SelectedOptionInput;
}>;

export type ProductQuery = {
  product?: StorefrontAPI.Maybe<
    Pick<
      StorefrontAPI.Product,
      | 'id'
      | 'title'
      | 'vendor'
      | 'handle'
      | 'productType'
      | 'tags'
      | 'descriptionHtml'
      | 'description'
      | 'publishedAt'
      | 'encodedVariantExistence'
      | 'encodedVariantAvailability'
    > & {
      collections: {
        nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
      };
      category?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.TaxonomyCategory, 'name'>
      >;
      faqs?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      variantLabel?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      variantName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      stoneOriginType?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      centerStoneWeight?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      totalStoneWeight?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      dimensions?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      certificateReport?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Metafield, 'value'>
      >;
      soldAs?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
      variantGroup?: StorefrontAPI.Maybe<{
        references?: StorefrontAPI.Maybe<{
          nodes: Array<
            Pick<StorefrontAPI.Product, 'handle' | 'availableForSale'> & {
              variantName?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Metafield, 'value'>
              >;
            }
          >;
        }>;
      }>;
      media: {
        nodes: Array<
          | ({__typename: 'ExternalVideo'} & Pick<
              StorefrontAPI.ExternalVideo,
              'embedUrl' | 'id' | 'alt' | 'mediaContentType'
            > & {
                previewImage?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Image, 'url'>
                >;
              })
          | ({__typename: 'MediaImage'} & Pick<
              StorefrontAPI.MediaImage,
              'id' | 'alt' | 'mediaContentType'
            > & {
                image?: StorefrontAPI.Maybe<
                  Pick<
                    StorefrontAPI.Image,
                    'id' | 'url' | 'altText' | 'width' | 'height'
                  >
                >;
                previewImage?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Image, 'url'>
                >;
              })
          | ({__typename: 'Model3d'} & Pick<
              StorefrontAPI.Model3d,
              'id' | 'alt' | 'mediaContentType'
            > & {
                previewImage?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Image, 'url'>
                >;
              })
          | ({__typename: 'Video'} & Pick<
              StorefrontAPI.Video,
              'id' | 'alt' | 'mediaContentType'
            > & {
                sources: Array<
                  Pick<StorefrontAPI.VideoSource, 'url' | 'mimeType'>
                >;
                previewImage?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Image, 'url'>
                >;
              })
        >;
      };
      options: Array<
        Pick<StorefrontAPI.ProductOption, 'name'> & {
          optionValues: Array<
            Pick<StorefrontAPI.ProductOptionValue, 'name'> & {
              firstSelectableVariant?: StorefrontAPI.Maybe<
                Pick<
                  StorefrontAPI.ProductVariant,
                  | 'availableForSale'
                  | 'id'
                  | 'sku'
                  | 'title'
                  | 'weight'
                  | 'weightUnit'
                > & {
                  compareAtPrice?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
                  >;
                  image?: StorefrontAPI.Maybe<
                    {__typename: 'Image'} & Pick<
                      StorefrontAPI.Image,
                      'id' | 'url' | 'altText' | 'width' | 'height'
                    >
                  >;
                  price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
                  product: Pick<StorefrontAPI.Product, 'title' | 'handle'>;
                  selectedOptions: Array<
                    Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
                  >;
                  unitPrice?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
                  >;
                  stoneOriginType?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Metafield, 'value'>
                  >;
                  centerStoneWeight?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Metafield, 'value'>
                  >;
                  totalStoneWeight?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Metafield, 'value'>
                  >;
                  dimensions?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Metafield, 'value'>
                  >;
                  certificateReport?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Metafield, 'value'>
                  >;
                  soldAs?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Metafield, 'value'>
                  >;
                }
              >;
              swatch?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.ProductOptionValueSwatch, 'color'> & {
                  image?: StorefrontAPI.Maybe<{
                    previewImage?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.Image, 'url'>
                    >;
                  }>;
                }
              >;
            }
          >;
        }
      >;
      selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
        Pick<
          StorefrontAPI.ProductVariant,
          'availableForSale' | 'id' | 'sku' | 'title' | 'weight' | 'weightUnit'
        > & {
          compareAtPrice?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
          >;
          image?: StorefrontAPI.Maybe<
            {__typename: 'Image'} & Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
          price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
          product: Pick<StorefrontAPI.Product, 'title' | 'handle'>;
          selectedOptions: Array<
            Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
          >;
          unitPrice?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
          >;
          stoneOriginType?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          centerStoneWeight?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          totalStoneWeight?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          dimensions?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          certificateReport?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          soldAs?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        }
      >;
      adjacentVariants: Array<
        Pick<
          StorefrontAPI.ProductVariant,
          'availableForSale' | 'id' | 'sku' | 'title' | 'weight' | 'weightUnit'
        > & {
          compareAtPrice?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
          >;
          image?: StorefrontAPI.Maybe<
            {__typename: 'Image'} & Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
          price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
          product: Pick<StorefrontAPI.Product, 'title' | 'handle'>;
          selectedOptions: Array<
            Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
          >;
          unitPrice?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
          >;
          stoneOriginType?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          centerStoneWeight?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          totalStoneWeight?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          dimensions?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          certificateReport?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          soldAs?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        }
      >;
      seo: Pick<StorefrontAPI.Seo, 'description' | 'title'>;
    }
  >;
};

export type VariantOptionsQueryVariables = StorefrontAPI.Exact<{
  id: StorefrontAPI.Scalars['ID']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type VariantOptionsQuery = {
  node?: StorefrontAPI.Maybe<{
    selectedOptions: Array<
      Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
    >;
    product: Pick<StorefrontAPI.Product, 'handle'>;
  }>;
};

export type RecommendedItemFragment = Pick<
  StorefrontAPI.Product,
  'id' | 'title' | 'handle' | 'publishedAt' | 'productType' | 'tags'
> & {
  groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  category?: StorefrontAPI.Maybe<Pick<StorefrontAPI.TaxonomyCategory, 'name'>>;
  priceRange: {
    minVariantPrice: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
  };
  featuredImage?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
  >;
  cardVideo: {
    nodes: Array<
      | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
      | Pick<StorefrontAPI.MediaImage, 'alt'>
      | Pick<StorefrontAPI.Model3d, 'alt'>
      | (Pick<StorefrontAPI.Video, 'alt'> & {
          sources: Array<
            Pick<StorefrontAPI.VideoSource, 'url' | 'mimeType' | 'height'>
          >;
        })
    >;
  };
  collections: {nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>};
  selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
      price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
      compareAtPrice?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
      >;
    }
  >;
};

export type ProductRecommendationsQueryVariables = StorefrontAPI.Exact<{
  productHandle?: StorefrontAPI.InputMaybe<
    StorefrontAPI.Scalars['String']['input']
  >;
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type ProductRecommendationsQuery = {
  productRecommendations?: StorefrontAPI.Maybe<
    Array<
      Pick<
        StorefrontAPI.Product,
        'id' | 'title' | 'handle' | 'publishedAt' | 'productType' | 'tags'
      > & {
        groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        category?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.TaxonomyCategory, 'name'>
        >;
        priceRange: {
          minVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
        };
        featuredImage?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'url' | 'altText' | 'width' | 'height'
          >
        >;
        cardVideo: {
          nodes: Array<
            | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
            | Pick<StorefrontAPI.MediaImage, 'alt'>
            | Pick<StorefrontAPI.Model3d, 'alt'>
            | (Pick<StorefrontAPI.Video, 'alt'> & {
                sources: Array<
                  Pick<StorefrontAPI.VideoSource, 'url' | 'mimeType' | 'height'>
                >;
              })
          >;
        };
        collections: {
          nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
        };
        selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
            price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
            >;
          }
        >;
      }
    >
  >;
};

export type RecommendationTopUpQueryVariables = StorefrontAPI.Exact<{
  handle: StorefrontAPI.Scalars['String']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type RecommendationTopUpQuery = {
  collection?: StorefrontAPI.Maybe<{
    products: {
      nodes: Array<
        Pick<
          StorefrontAPI.Product,
          'id' | 'title' | 'handle' | 'publishedAt' | 'productType' | 'tags'
        > & {
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          category?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.TaxonomyCategory, 'name'>
          >;
          priceRange: {
            minVariantPrice: Pick<
              StorefrontAPI.MoneyV2,
              'amount' | 'currencyCode'
            >;
          };
          featuredImage?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
          cardVideo: {
            nodes: Array<
              | Pick<StorefrontAPI.ExternalVideo, 'embedUrl' | 'host' | 'alt'>
              | Pick<StorefrontAPI.MediaImage, 'alt'>
              | Pick<StorefrontAPI.Model3d, 'alt'>
              | (Pick<StorefrontAPI.Video, 'alt'> & {
                  sources: Array<
                    Pick<
                      StorefrontAPI.VideoSource,
                      'url' | 'mimeType' | 'height'
                    >
                  >;
                })
            >;
          };
          collections: {
            nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
          };
          selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
            }
          >;
        }
      >;
    };
  }>;
};

export type BundlePartnerQueryVariables = StorefrontAPI.Exact<{
  handle: StorefrontAPI.Scalars['String']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type BundlePartnerQuery = {
  collection?: StorefrontAPI.Maybe<{
    products: {
      nodes: Array<
        Pick<
          StorefrontAPI.Product,
          'id' | 'title' | 'handle' | 'productType'
        > & {
          collections: {nodes: Array<Pick<StorefrontAPI.Collection, 'id'>>};
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          category?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.TaxonomyCategory, 'name'>
          >;
          featuredImage?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Image, 'url' | 'altText'>
          >;
          selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.ProductVariant,
              'id' | 'availableForSale' | 'title'
            > & {
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
              image?: StorefrontAPI.Maybe<
                Pick<
                  StorefrontAPI.Image,
                  'id' | 'url' | 'altText' | 'width' | 'height'
                >
              >;
              selectedOptions: Array<
                Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
              >;
            }
          >;
        }
      >;
    };
  }>;
};

export type AjaxProductQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  handle: StorefrontAPI.Scalars['String']['input'];
}>;

export type AjaxProductQuery = {
  product?: StorefrontAPI.Maybe<
    Pick<
      StorefrontAPI.Product,
      | 'id'
      | 'title'
      | 'handle'
      | 'descriptionHtml'
      | 'vendor'
      | 'productType'
      | 'createdAt'
      | 'updatedAt'
      | 'publishedAt'
    > & {
      options: Array<
        Pick<StorefrontAPI.ProductOption, 'name'> & {
          optionValues: Array<Pick<StorefrontAPI.ProductOptionValue, 'name'>>;
        }
      >;
      images: {
        nodes: Array<Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText'>>;
      };
      variants: {
        nodes: Array<
          Pick<
            StorefrontAPI.ProductVariant,
            'id' | 'title' | 'sku' | 'availableForSale' | 'requiresShipping'
          > & {
            price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
            >;
            selectedOptions: Array<
              Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
            >;
            image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'id'>>;
          }
        >;
      };
    }
  >;
};

export type SearchProductFragment = {__typename: 'Product'} & Pick<
  StorefrontAPI.Product,
  | 'handle'
  | 'id'
  | 'productType'
  | 'publishedAt'
  | 'title'
  | 'trackingParameters'
  | 'vendor'
> & {
    collections: {
      nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
    };
    category?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.TaxonomyCategory, 'name'>
    >;
    groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
    featuredImage?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
    >;
    priceRange: {
      minVariantPrice: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
    };
    selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ProductVariant, 'id'> & {
        image?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Image, 'url' | 'altText' | 'width' | 'height'>
        >;
        price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
        compareAtPrice?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
        >;
        selectedOptions: Array<
          Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
        >;
        product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
      }
    >;
  };

export type SearchPageFragment = {__typename: 'Page'} & Pick<
  StorefrontAPI.Page,
  'handle' | 'id' | 'title' | 'trackingParameters'
>;

export type RegularSearchQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  first?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['Int']['input']>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  term: StorefrontAPI.Scalars['String']['input'];
  partialTerm: StorefrontAPI.Scalars['String']['input'];
  skuTerm: StorefrontAPI.Scalars['String']['input'];
  titleQuery: StorefrontAPI.Scalars['String']['input'];
  hasDecimal: StorefrontAPI.Scalars['Boolean']['input'];
  sortKey?: StorefrontAPI.InputMaybe<StorefrontAPI.SearchSortKeys>;
  reverse?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['Boolean']['input']>;
}>;

export type RegularSearchQuery = {
  pages: {
    nodes: Array<
      {__typename: 'Page'} & Pick<
        StorefrontAPI.Page,
        'handle' | 'id' | 'title' | 'trackingParameters'
      >
    >;
  };
  products: {
    nodes: Array<
      {__typename: 'Product'} & Pick<
        StorefrontAPI.Product,
        | 'handle'
        | 'id'
        | 'productType'
        | 'publishedAt'
        | 'title'
        | 'trackingParameters'
        | 'vendor'
      > & {
          collections: {
            nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
          };
          category?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.TaxonomyCategory, 'name'>
          >;
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          featuredImage?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
          priceRange: {
            minVariantPrice: Pick<
              StorefrontAPI.MoneyV2,
              'amount' | 'currencyCode'
            >;
          };
          selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ProductVariant, 'id'> & {
              image?: StorefrontAPI.Maybe<
                Pick<
                  StorefrontAPI.Image,
                  'url' | 'altText' | 'width' | 'height'
                >
              >;
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
              selectedOptions: Array<
                Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
              >;
              product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
            }
          >;
        }
    >;
  };
  partial: {
    nodes: Array<
      {__typename: 'Product'} & Pick<
        StorefrontAPI.Product,
        | 'handle'
        | 'id'
        | 'productType'
        | 'publishedAt'
        | 'title'
        | 'trackingParameters'
        | 'vendor'
      > & {
          collections: {
            nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
          };
          category?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.TaxonomyCategory, 'name'>
          >;
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          featuredImage?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
          priceRange: {
            minVariantPrice: Pick<
              StorefrontAPI.MoneyV2,
              'amount' | 'currencyCode'
            >;
          };
          selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ProductVariant, 'id'> & {
              image?: StorefrontAPI.Maybe<
                Pick<
                  StorefrontAPI.Image,
                  'url' | 'altText' | 'width' | 'height'
                >
              >;
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
              selectedOptions: Array<
                Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
              >;
              product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
            }
          >;
        }
    >;
  };
  bySku: {
    nodes: Array<
      {__typename: 'Product'} & Pick<
        StorefrontAPI.Product,
        | 'handle'
        | 'id'
        | 'productType'
        | 'publishedAt'
        | 'title'
        | 'trackingParameters'
        | 'vendor'
      > & {
          collections: {
            nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
          };
          category?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.TaxonomyCategory, 'name'>
          >;
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          featuredImage?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
          priceRange: {
            minVariantPrice: Pick<
              StorefrontAPI.MoneyV2,
              'amount' | 'currencyCode'
            >;
          };
          selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ProductVariant, 'id'> & {
              image?: StorefrontAPI.Maybe<
                Pick<
                  StorefrontAPI.Image,
                  'url' | 'altText' | 'width' | 'height'
                >
              >;
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
              selectedOptions: Array<
                Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
              >;
              product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
            }
          >;
        }
    >;
  };
  byTitle?: {
    nodes: Array<
      {__typename: 'Product'} & Pick<
        StorefrontAPI.Product,
        | 'handle'
        | 'id'
        | 'productType'
        | 'publishedAt'
        | 'title'
        | 'trackingParameters'
        | 'vendor'
      > & {
          collections: {
            nodes: Array<Pick<StorefrontAPI.Collection, 'id' | 'handle'>>;
          };
          category?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.TaxonomyCategory, 'name'>
          >;
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          featuredImage?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
          priceRange: {
            minVariantPrice: Pick<
              StorefrontAPI.MoneyV2,
              'amount' | 'currencyCode'
            >;
          };
          selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ProductVariant, 'id'> & {
              image?: StorefrontAPI.Maybe<
                Pick<
                  StorefrontAPI.Image,
                  'url' | 'altText' | 'width' | 'height'
                >
              >;
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
              selectedOptions: Array<
                Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
              >;
              product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
            }
          >;
        }
    >;
  };
};

export type SearchIndexQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  query: StorefrontAPI.Scalars['String']['input'];
  after?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['String']['input']>;
}>;

export type SearchIndexQuery = {
  products: {
    nodes: Array<
      Pick<StorefrontAPI.Product, 'id' | 'handle' | 'title' | 'productType'> & {
        category?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.TaxonomyCategory, 'name'>
        >;
        groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        options: Array<
          Pick<StorefrontAPI.ProductOption, 'name'> & {
            optionValues: Array<
              Pick<StorefrontAPI.ProductOptionValue, 'name'> & {
                firstSelectableVariant?: StorefrontAPI.Maybe<{
                  price: Pick<StorefrontAPI.MoneyV2, 'amount'>;
                }>;
              }
            >;
          }
        >;
        collections: {nodes: Array<Pick<StorefrontAPI.Collection, 'handle'>>};
        selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<{
          price: Pick<StorefrontAPI.MoneyV2, 'amount'>;
        }>;
        priceRange: {minVariantPrice: Pick<StorefrontAPI.MoneyV2, 'amount'>};
      }
    >;
    pageInfo: Pick<StorefrontAPI.PageInfo, 'hasNextPage' | 'endCursor'>;
  };
};

export type PredictiveProductFragment = {__typename: 'Product'} & Pick<
  StorefrontAPI.Product,
  'id' | 'title' | 'handle' | 'productType' | 'trackingParameters'
> & {
    collections: {nodes: Array<Pick<StorefrontAPI.Collection, 'id'>>};
    groupName?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
    category?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.TaxonomyCategory, 'name'>
    >;
    selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ProductVariant, 'id'> & {
        image?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Image, 'url' | 'altText' | 'width' | 'height'>
        >;
        compareAtPrice?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
        >;
        price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
      }
    >;
  };

export type PredictiveQueryFragment = {
  __typename: 'SearchQuerySuggestion';
} & Pick<
  StorefrontAPI.SearchQuerySuggestion,
  'text' | 'styledText' | 'trackingParameters'
>;

export type QuickSearchQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  term: StorefrontAPI.Scalars['String']['input'];
  partialTerm: StorefrontAPI.Scalars['String']['input'];
  skuTerm: StorefrontAPI.Scalars['String']['input'];
  titleQuery: StorefrontAPI.Scalars['String']['input'];
  hasDecimal: StorefrontAPI.Scalars['Boolean']['input'];
  productCount: StorefrontAPI.Scalars['Int']['input'];
}>;

export type QuickSearchQuery = {
  products: Pick<StorefrontAPI.SearchResultItemConnection, 'totalCount'> & {
    nodes: Array<
      {__typename: 'Product'} & Pick<
        StorefrontAPI.Product,
        'id' | 'title' | 'handle' | 'productType' | 'trackingParameters'
      > & {
          collections: {nodes: Array<Pick<StorefrontAPI.Collection, 'id'>>};
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          category?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.TaxonomyCategory, 'name'>
          >;
          selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ProductVariant, 'id'> & {
              image?: StorefrontAPI.Maybe<
                Pick<
                  StorefrontAPI.Image,
                  'url' | 'altText' | 'width' | 'height'
                >
              >;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
            }
          >;
        }
    >;
  };
  partial: {
    nodes: Array<
      {__typename: 'Product'} & Pick<
        StorefrontAPI.Product,
        'id' | 'title' | 'handle' | 'productType' | 'trackingParameters'
      > & {
          collections: {nodes: Array<Pick<StorefrontAPI.Collection, 'id'>>};
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          category?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.TaxonomyCategory, 'name'>
          >;
          selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ProductVariant, 'id'> & {
              image?: StorefrontAPI.Maybe<
                Pick<
                  StorefrontAPI.Image,
                  'url' | 'altText' | 'width' | 'height'
                >
              >;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
            }
          >;
        }
    >;
  };
  bySku: {
    nodes: Array<
      {__typename: 'Product'} & Pick<
        StorefrontAPI.Product,
        'id' | 'title' | 'handle' | 'productType' | 'trackingParameters'
      > & {
          collections: {nodes: Array<Pick<StorefrontAPI.Collection, 'id'>>};
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          category?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.TaxonomyCategory, 'name'>
          >;
          selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ProductVariant, 'id'> & {
              image?: StorefrontAPI.Maybe<
                Pick<
                  StorefrontAPI.Image,
                  'url' | 'altText' | 'width' | 'height'
                >
              >;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
            }
          >;
        }
    >;
  };
  byTitle?: {
    nodes: Array<
      {__typename: 'Product'} & Pick<
        StorefrontAPI.Product,
        'id' | 'title' | 'handle' | 'productType' | 'trackingParameters'
      > & {
          collections: {nodes: Array<Pick<StorefrontAPI.Collection, 'id'>>};
          groupName?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Metafield, 'value'>
          >;
          category?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.TaxonomyCategory, 'name'>
          >;
          selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ProductVariant, 'id'> & {
              image?: StorefrontAPI.Maybe<
                Pick<
                  StorefrontAPI.Image,
                  'url' | 'altText' | 'width' | 'height'
                >
              >;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
            }
          >;
        }
    >;
  };
  predictiveSearch?: StorefrontAPI.Maybe<{
    queries: Array<
      {__typename: 'SearchQuerySuggestion'} & Pick<
        StorefrontAPI.SearchQuerySuggestion,
        'text' | 'styledText' | 'trackingParameters'
      >
    >;
  }>;
};

export type WishlistProductFragment = Pick<
  StorefrontAPI.Product,
  'id' | 'title' | 'handle' | 'publishedAt' | 'productType' | 'tags'
> & {
  category?: StorefrontAPI.Maybe<Pick<StorefrontAPI.TaxonomyCategory, 'name'>>;
  priceRange: {
    minVariantPrice: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
  };
  featuredImage?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
  >;
  collections: {nodes: Array<Pick<StorefrontAPI.Collection, 'handle'>>};
  selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
      price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
      compareAtPrice?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
      >;
    }
  >;
};

export type WishlistProductQueryVariables = StorefrontAPI.Exact<{
  handle: StorefrontAPI.Scalars['String']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type WishlistProductQuery = {
  product?: StorefrontAPI.Maybe<
    Pick<
      StorefrontAPI.Product,
      'id' | 'title' | 'handle' | 'publishedAt' | 'productType' | 'tags'
    > & {
      category?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.TaxonomyCategory, 'name'>
      >;
      priceRange: {
        minVariantPrice: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
      };
      featuredImage?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
      >;
      collections: {nodes: Array<Pick<StorefrontAPI.Collection, 'handle'>>};
      selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.ProductVariant, 'id' | 'availableForSale'> & {
          price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
          compareAtPrice?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
          >;
        }
      >;
    }
  >;
};

interface GeneratedQueryTypes {
  '#graphql\n  query TrustBadges($country: CountryCode, $language: LanguageCode)\n    @inContext(country: $country, language: $language) {\n    metaobject(\n      handle: {\n        type: "trust_badges_data"\n        handle: "trust-badges-data-qgta9zi1"\n      }\n    ) {\n      fields {\n        key\n        value\n      }\n    }\n  }\n': {
    return: TrustBadgesQuery;
    variables: TrustBadgesQueryVariables;
  };
  '#graphql\n  #graphql\n  fragment MoneyProductItem on MoneyV2 {\n    amount\n    currencyCode\n  }\n  fragment ProductItem on Product {\n    id\n    handle\n    title\n    # New Arrival badge — see cardBadges() in ProductItem.tsx.\n    publishedAt\n    # Products sharing a group name render as one card — see groupProducts.\n    groupName: metafield(namespace: "custom", key: "group_name") {\n      value\n    }\n    # Only used to resolve each product card\'s collection-nested link path\n    # (productCanonicalPath). Without them that falls back to the flat\n    # /products/<handle>, which serves the product too.\n    productType\n    category {\n      name\n    }\n    featuredImage {\n      id\n      altText\n      url\n      width\n      height\n    }\n    # Hover video — see CardVideo in ProductItem.tsx. Aliased so it can\'t\n    # clash with the media(first: 25) some card queries select alongside this\n    # fragment. Store videos sit third in the gallery, so five covers them.\n    # ExternalVideo is the YouTube embed most products use.\n    cardVideo: media(first: 5) {\n      nodes {\n        # Metal tag (t4optionN_M), matched to the card photo.\n        alt\n        ... on Video {\n          sources {\n            url\n            mimeType\n            height\n          }\n        }\n        ... on ExternalVideo {\n          embedUrl\n          host\n        }\n      }\n    }\n    # Card badges. Tags drive Karat/Diamond and best-sellers\n    # membership drives Best Seller. See cardBadges() in\n    # ProductItem.tsx for why only those, and only from here.\n    tags\n    collections(first: 15) {\n      nodes {\n        id\n        handle\n      }\n    }\n    selectedOrFirstAvailableVariant {\n      id\n      availableForSale\n      # The one real identifier in the ItemList\'s Product nodes — what an\n      # agent or a feed matches this piece by when the title is ambiguous.\n      # See collectionItemListJsonLd.\n      sku\n      # Card badges: a Sale badge must come from a real\n      # compare-at price, never from a tag someone typed.\n      price {\n        amount\n        currencyCode\n      }\n      compareAtPrice {\n        amount\n        currencyCode\n      }\n    }\n    priceRange {\n      minVariantPrice {\n        ...MoneyProductItem\n      }\n      maxVariantPrice {\n        ...MoneyProductItem\n      }\n    }\n  }\n\n  query CollectionFacetCards(\n    $ids: [ID!]!\n    $country: CountryCode\n    $language: LanguageCode\n  ) @inContext(country: $country, language: $language) {\n    nodes(ids: $ids) {\n      ... on Product {\n        ...ProductItem\n        options {\n          name\n          optionValues {\n            name\n            firstSelectableVariant {\n              id\n              availableForSale\n              selectedOptions {\n                name\n                value\n              }\n              image {\n                id\n                url\n                altText\n                width\n                height\n              }\n              price {\n                amount\n                currencyCode\n              }\n              compareAtPrice {\n                amount\n                currencyCode\n              }\n            }\n          }\n        }\n        media(first: 25) {\n          nodes {\n            alt\n            ... on MediaImage {\n              image {\n                id\n                url\n                altText\n                width\n                height\n              }\n            }\n          }\n        }\n      }\n    }\n  }\n': {
    return: CollectionFacetCardsQuery;
    variables: CollectionFacetCardsQueryVariables;
  };
  '#graphql\n  query Faqs($country: CountryCode, $language: LanguageCode)\n    @inContext(country: $country, language: $language) {\n    metaobjects(type: "pages_faqs", first: 100) {\n      nodes {\n        handle\n        fields {\n          key\n          value\n        }\n      }\n    }\n  }\n': {
    return: FaqsQuery;
    variables: FaqsQueryVariables;
  };
  '#graphql\n  fragment Shop on Shop {\n    id\n    name\n    description\n    primaryDomain {\n      url\n    }\n    brand {\n      logo {\n        image {\n          url\n        }\n      }\n    }\n  }\n  query Header(\n    $country: CountryCode\n    $headerMenuHandle: String!\n    $language: LanguageCode\n  ) @inContext(language: $language, country: $country) {\n    shop {\n      ...Shop\n    }\n    menu(handle: $headerMenuHandle) {\n      ...Menu\n    }\n    chainsGroup1: menu(handle: "chains-copy-copy-1") {\n      ...Menu\n    }\n    chainsGroup2: menu(handle: "chains-copy-copy") {\n      ...Menu\n    }\n    chainsGroup3: menu(handle: "chains-copy") {\n      ...Menu\n    }\n    braceletsMenu: menu(handle: "bracelets-1") {\n      ...Menu\n    }\n    earringsMenu: menu(handle: "earrings") {\n      ...Menu\n    }\n    pendantsMenu: menu(handle: "pendants") {\n      ...Menu\n    }\n    chainWithPendantMenu: menu(handle: "chain-with-pendant") {\n      ...Menu\n    }\n    diamondMenu: menu(handle: "diamond") {\n      ...Menu\n    }\n    engagementRingsMenu: menu(handle: "engagement-rings") {\n      ...Menu\n    }\n    ringsMenu: menu(handle: "rings") {\n      ...Menu\n    }\n  }\n  #graphql\n  fragment MenuItem on MenuItem {\n    id\n    resourceId\n    tags\n    title\n    type\n    url\n    resource {\n      __typename\n      ... on Collection {\n        # handle and title come from the COLLECTION, not the menu link.\n        #\n        # A Shopify menu item carries its own hand-typed title, and renaming a\n        # collection does not touch it — which is how "Clover Necklaces" ended\n        # up still reading "Women Necklaces" in one menu. handle is also the\n        # only reliable dedupe key: the same collection is linked from more\n        # than one of the menus that feed the Chains department, and matching\n        # on the typed title cannot see that they are the same thing.\n        handle\n        title\n        products(first: 1) {\n          nodes {\n            id\n          }\n        }\n      }\n    }\n  }\n  fragment ChildMenuItem on MenuItem {\n    ...MenuItem\n  }\n  fragment ParentMenuItem on MenuItem {\n    ...MenuItem\n    items {\n      ...ChildMenuItem\n    }\n  }\n  fragment Menu on Menu {\n    id\n    items {\n      ...ParentMenuItem\n    }\n  }\n\n': {
    return: HeaderQuery;
    variables: HeaderQueryVariables;
  };
  '#graphql\n  query Footer(\n    $country: CountryCode\n    $footerMenuHandle: String!\n    $language: LanguageCode\n  ) @inContext(language: $language, country: $country) {\n    menu(handle: $footerMenuHandle) {\n      ...Menu\n    }\n  }\n  #graphql\n  fragment MenuItem on MenuItem {\n    id\n    resourceId\n    tags\n    title\n    type\n    url\n    resource {\n      __typename\n      ... on Collection {\n        # handle and title come from the COLLECTION, not the menu link.\n        #\n        # A Shopify menu item carries its own hand-typed title, and renaming a\n        # collection does not touch it — which is how "Clover Necklaces" ended\n        # up still reading "Women Necklaces" in one menu. handle is also the\n        # only reliable dedupe key: the same collection is linked from more\n        # than one of the menus that feed the Chains department, and matching\n        # on the typed title cannot see that they are the same thing.\n        handle\n        title\n        products(first: 1) {\n          nodes {\n            id\n          }\n        }\n      }\n    }\n  }\n  fragment ChildMenuItem on MenuItem {\n    ...MenuItem\n  }\n  fragment ParentMenuItem on MenuItem {\n    ...MenuItem\n    items {\n      ...ChildMenuItem\n    }\n  }\n  fragment Menu on Menu {\n    id\n    items {\n      ...ParentMenuItem\n    }\n  }\n\n': {
    return: FooterQuery;
    variables: FooterQueryVariables;
  };
  '#graphql\n  query PromotionalCampaigns {\n    metaobjects(type: "promotional_campaign", first: 20) {\n      nodes {\n        id\n        fields {\n          key\n          value\n          reference { ... on MediaImage { image { url } } }\n          references(first: 250) {\n            nodes { ... on Collection { id } ... on Product { id } }\n          }\n        }\n      }\n    }\n  }\n': {
    return: PromotionalCampaignsQuery;
    variables: PromotionalCampaignsQueryVariables;
  };
  '#graphql\n  query ShopPayInstallments($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    shop {\n      shopPayInstallmentsPricing {\n        minPrice { amount currencyCode }\n        maxPrice { amount currencyCode }\n        financingPlans {\n          minPrice { amount currencyCode }\n          maxPrice { amount currencyCode }\n          terms {\n            apr\n            loanType\n            installmentsCount { count }\n          }\n        }\n      }\n    }\n  }\n': {
    return: ShopPayInstallmentsQuery;
    variables: ShopPayInstallmentsQueryVariables;
  };
  '#graphql\n  query SitePolicies {\n    metaobject(handle: {handle: "storewide-policies", type: "site_policies"}) {\n      fields { key value }\n    }\n  }\n': {
    return: SitePoliciesQuery;
    variables: SitePoliciesQueryVariables;
  };
  '#graphql\n  query ZeroPriceGuard($ids: [ID!]!) {\n    nodes(ids: $ids) {\n      ... on ProductVariant {\n        id\n        price {\n          amount\n        }\n      }\n    }\n  }\n': {
    return: ZeroPriceGuardQuery;
    variables: ZeroPriceGuardQueryVariables;
  };
  '#graphql\n  query LlmsProducts($country: CountryCode, $language: LanguageCode)\n   @inContext(country: $country, language: $language) {\n    products(first: 20, sortKey: BEST_SELLING) {\n      nodes {\n        handle\n        title\n        # Products sharing a group name are listed once — see groupProducts.\n        groupName: metafield(namespace: "custom", key: "group_name") {\n          value\n        }\n        productType\n        category {\n          name\n        }\n        priceRange {\n          minVariantPrice {\n            amount\n            currencyCode\n          }\n        }\n      }\n    }\n  }\n': {
    return: LlmsProductsQuery;
    variables: LlmsProductsQueryVariables;
  };
  '#graphql\n  query StoreRobots($country: CountryCode, $language: LanguageCode)\n   @inContext(country: $country, language: $language) {\n    shop {\n      id\n    }\n  }\n': {
    return: StoreRobotsQuery;
    variables: StoreRobotsQueryVariables;
  };
  '#graphql\n  fragment FeaturedCollection on Collection {\n    id\n    title\n    image {\n      id\n      url\n      altText\n      width\n      height\n    }\n    handle\n    # No sortKey: the default is COLLECTION_DEFAULT, which is the collection\'s\n    # OWN order — the manual arrangement set in the admin. Naming MANUAL here\n    # instead would break the rail the day someone switches "All" to sort by\n    # best-selling or price, because MANUAL returns nothing then.\n    #\n    # 48: the loader shows a random 24 of them on each load (rotation), and\n    # the rail reveals RAIL_BATCH (8) at a time as you scroll.\n    products(first: 48) {\n      nodes {\n        id\n        title\n        handle\n        # Kind of piece, so the rail never puts two alike side by side.\n        productType\n        # Products sharing a group name render as one card — see groupProducts.\n        groupName: metafield(namespace: "custom", key: "group_name") {\n          value\n        }\n        priceRange {\n          minVariantPrice {\n            amount\n            currencyCode\n          }\n        }\n        featuredImage {\n          id\n          url\n          altText\n          width\n          height\n        }\n        # Hover video — see CardVideo in ProductItem.tsx.\n        cardVideo: media(first: 5) {\n          nodes {\n            # Metal tag (t4optionN_M), matched to the card photo.\n            alt\n            ... on Video {\n              sources {\n                url\n                mimeType\n                height\n              }\n            }\n            ... on ExternalVideo {\n              embedUrl\n              host\n            }\n          }\n        }\n        # Card badges. Tags drive Karat/Diamond and best-sellers\n        # membership drives Best Seller. See cardBadges() in\n        # ProductItem.tsx for why only those, and only from here.\n        tags\n        collections(first: 15) {\n          nodes {\n            id\n            handle\n          }\n        }\n        selectedOrFirstAvailableVariant {\n          id\n          availableForSale\n          # Card badges: a Sale badge must come from a real\n          # compare-at price, never from a tag someone typed.\n          price {\n            amount\n            currencyCode\n          }\n          compareAtPrice {\n            amount\n            currencyCode\n          }\n        }\n      }\n    }\n  }\n  query FeaturedCollection($country: CountryCode, $language: LanguageCode)\n    @inContext(country: $country, language: $language) {\n    collection(handle: "all") {\n      ...FeaturedCollection\n    }\n  }\n': {
    return: FeaturedCollectionQuery;
    variables: FeaturedCollectionQueryVariables;
  };
  '#graphql\n  fragment CategoryCollection on Collection {\n    id\n    title\n    handle\n    image {\n      url\n      altText\n    }\n  }\n  query ShopByCategories($country: CountryCode, $language: LanguageCode)\n    @inContext(country: $country, language: $language) {\n    rings: collection(handle: "rings") {\n      ...CategoryCollection\n    }\n    chains: collection(handle: "chains") {\n      ...CategoryCollection\n    }\n    bracelets: collection(handle: "bracelets") {\n      ...CategoryCollection\n    }\n    earrings: collection(handle: "earrings") {\n      ...CategoryCollection\n    }\n    pendants: collection(handle: "pendants") {\n      ...CategoryCollection\n    }\n    necklaces: collection(handle: "necklaces") {\n      ...CategoryCollection\n    }\n    charms: collection(handle: "charms") {\n      ...CategoryCollection\n    }\n    diamond: collection(handle: "diamond") {\n      ...CategoryCollection\n    }\n    engagementRings: collection(handle: "engagement-rings") {\n      ...CategoryCollection\n    }\n  }\n': {
    return: ShopByCategoriesQuery;
    variables: ShopByCategoriesQueryVariables;
  };
  '#graphql\n  query HeroContent($country: CountryCode, $language: LanguageCode)\n    @inContext(country: $country, language: $language) {\n    desktop: metaobject(\n      handle: {type: "web_hero_section", handle: "web-hero-section-ogaqzqnu"}\n    ) {\n      fields {\n        key\n        references(first: 10) {\n          nodes {\n            ...HeroSlide\n          }\n        }\n        reference {\n          ...HeroSlide\n        }\n      }\n    }\n    # Same container shape as desktop, pointing at the portrait (1400x2000)\n    # variants of the same four slides.\n    mobile: metaobject(\n      handle: {type: "web_hero_section", handle: "mobile_hero_section"}\n    ) {\n      fields {\n        key\n        references(first: 10) {\n          nodes {\n            ...HeroSlide\n          }\n        }\n        reference {\n          ...HeroSlide\n        }\n      }\n    }\n  }\n  #graphql\n  fragment HeroSlide on Metaobject {\n    handle\n    fields {\n      key\n      value\n      reference {\n        ... on MediaImage {\n          image {\n            url\n            altText\n          }\n        }\n      }\n    }\n  }\n\n': {
    return: HeroContentQuery;
    variables: HeroContentQueryVariables;
  };
  '#graphql\n  fragment RecommendedProduct on Product {\n    id\n    title\n    handle\n    # New Arrival badge — see cardBadges() in ProductItem.tsx.\n    publishedAt\n    # Products sharing a group name render as one card — see groupProducts.\n    groupName: metafield(namespace: "custom", key: "group_name") {\n      value\n    }\n    # Resolve each card\'s canonical /collections/<category>/products/<handle>\n    # link. Without them the card falls back to the flat path, which 301s.\n    productType\n    category {\n      name\n    }\n    priceRange {\n      minVariantPrice {\n        amount\n        currencyCode\n      }\n    }\n    featuredImage {\n      id\n      url\n      altText\n      width\n      height\n    }\n    # Hover video — see CardVideo in ProductItem.tsx.\n    cardVideo: media(first: 5) {\n      nodes {\n        # Metal tag (t4optionN_M), matched to the card photo.\n        alt\n        ... on Video {\n          sources {\n            url\n            mimeType\n            height\n          }\n        }\n        ... on ExternalVideo {\n          embedUrl\n          host\n        }\n      }\n    }\n    # Card badges. Tags drive Karat/Diamond and best-sellers\n    # membership drives Best Seller. See cardBadges() in\n    # ProductItem.tsx for why only those, and only from here.\n    tags\n    collections(first: 15) {\n      nodes {\n        id\n        handle\n      }\n    }\n    selectedOrFirstAvailableVariant {\n      id\n      availableForSale\n      # Card badges: a Sale badge must come from a real\n      # compare-at price, never from a tag someone typed.\n      price {\n        amount\n        currencyCode\n      }\n      compareAtPrice {\n        amount\n        currencyCode\n      }\n    }\n  }\n  # One newest-first slice per department, not one flat newest-first query\n  # across the whole catalogue. A flat query reads as "New Arrivals" but is\n  # really "whatever category got bulk-uploaded most recently" — a single\n  # same-day batch of earrings can fill all 24 slots and shut out every other\n  # department for as long as it stays the most recent thing in the store.\n  # Six aliased department collections, eight each, interleaved client-side\n  # (see balancedNewArrivals below), keeps the rail representative of the\n  # whole catalogue instead of whichever category shipped last.\n  #\n  # Not engagement-rings or diamond: both are cross-cuts of the six below\n  # (57/144 engagement-rings products are also in rings; 184/309 diamond\n  # products are also in pendants) rather than distinct product types, so\n  # including them risks the same product filling two of the rail\'s slots.\n  query RecommendedProducts ($country: CountryCode, $language: LanguageCode)\n    @inContext(country: $country, language: $language) {\n    bracelets: collection(handle: "bracelets") {\n      products(first: 24, sortKey: CREATED, reverse: true) {\n        nodes {\n          ...RecommendedProduct\n        }\n      }\n    }\n    chains: collection(handle: "chains") {\n      products(first: 24, sortKey: CREATED, reverse: true) {\n        nodes {\n          ...RecommendedProduct\n        }\n      }\n    }\n    necklaces: collection(handle: "necklaces") {\n      products(first: 24, sortKey: CREATED, reverse: true) {\n        nodes {\n          ...RecommendedProduct\n        }\n      }\n    }\n    earrings: collection(handle: "earrings") {\n      products(first: 24, sortKey: CREATED, reverse: true) {\n        nodes {\n          ...RecommendedProduct\n        }\n      }\n    }\n    pendants: collection(handle: "pendants") {\n      products(first: 24, sortKey: CREATED, reverse: true) {\n        nodes {\n          ...RecommendedProduct\n        }\n      }\n    }\n    rings: collection(handle: "rings") {\n      products(first: 24, sortKey: CREATED, reverse: true) {\n        nodes {\n          ...RecommendedProduct\n        }\n      }\n    }\n  }\n': {
    return: RecommendedProductsQuery;
    variables: RecommendedProductsQueryVariables;
  };
  '#graphql\n  fragment BestSellingProduct on Product {\n    id\n    title\n    handle\n    # New Arrival badge — see cardBadges() in ProductItem.tsx.\n    publishedAt\n    # Products sharing a group name render as one card — see groupProducts.\n    groupName: metafield(namespace: "custom", key: "group_name") {\n      value\n    }\n    # See RecommendedProduct — canonical link resolution.\n    productType\n    category {\n      name\n    }\n    priceRange {\n      minVariantPrice {\n        amount\n        currencyCode\n      }\n    }\n    featuredImage {\n      id\n      url\n      altText\n      width\n      height\n    }\n    # Hover video — see CardVideo in ProductItem.tsx.\n    cardVideo: media(first: 5) {\n      nodes {\n        # Metal tag (t4optionN_M), matched to the card photo.\n        alt\n        ... on Video {\n          sources {\n            url\n            mimeType\n            height\n          }\n        }\n        ... on ExternalVideo {\n          embedUrl\n          host\n        }\n      }\n    }\n    # Card badges. Tags drive Karat/Diamond and best-sellers\n    # membership drives Best Seller. See cardBadges() in\n    # ProductItem.tsx for why only those, and only from here.\n    tags\n    collections(first: 15) {\n      nodes {\n        id\n        handle\n      }\n    }\n    selectedOrFirstAvailableVariant {\n      id\n      availableForSale\n      # Card badges: a Sale badge must come from a real\n      # compare-at price, never from a tag someone typed.\n      price {\n        amount\n        currencyCode\n      }\n      compareAtPrice {\n        amount\n        currencyCode\n      }\n    }\n  }\n  query BestSellingProducts ($country: CountryCode, $language: LanguageCode)\n    @inContext(country: $country, language: $language) {\n    collection(handle: "best-sellers") {\n      handle\n      products(first: 24) {\n        nodes {\n          ...BestSellingProduct\n        }\n      }\n    }\n  }\n': {
    return: BestSellingProductsQuery;
    variables: BestSellingProductsQueryVariables;
  };
  '#graphql\n  fragment GenderArrivalProduct on Product {\n    id\n    title\n    handle\n    # New Arrival badge — see cardBadges() in ProductItem.tsx.\n    publishedAt\n    # Products sharing a group name render as one card — see groupProducts.\n    groupName: metafield(namespace: "custom", key: "group_name") {\n      value\n    }\n    # See RecommendedProduct — canonical link resolution.\n    productType\n    category {\n      name\n    }\n    priceRange {\n      minVariantPrice {\n        amount\n        currencyCode\n      }\n    }\n    featuredImage {\n      id\n      url\n      altText\n      width\n      height\n    }\n    # Hover video — see CardVideo in ProductItem.tsx.\n    cardVideo: media(first: 5) {\n      nodes {\n        # Metal tag (t4optionN_M), matched to the card photo.\n        alt\n        ... on Video {\n          sources {\n            url\n            mimeType\n            height\n          }\n        }\n        ... on ExternalVideo {\n          embedUrl\n          host\n        }\n      }\n    }\n    # Card badges. Tags drive Karat/Diamond and best-sellers\n    # membership drives Best Seller. See cardBadges() in\n    # ProductItem.tsx for why only those, and only from here.\n    tags\n    collections(first: 15) {\n      nodes {\n        id\n        handle\n      }\n    }\n    selectedOrFirstAvailableVariant {\n      id\n      availableForSale\n      # Card badges: a Sale badge must come from a real\n      # compare-at price, never from a tag someone typed.\n      price {\n        amount\n        currencyCode\n      }\n      compareAtPrice {\n        amount\n        currencyCode\n      }\n    }\n  }\n  query NewArrivalsByGender($country: CountryCode, $language: LanguageCode)\n    @inContext(country: $country, language: $language) {\n    womens: collection(handle: "womens") {\n      products(first: 48, sortKey: CREATED, reverse: true) {\n        nodes {\n          ...GenderArrivalProduct\n        }\n      }\n    }\n    mens: collection(handle: "mens") {\n      products(first: 48, sortKey: CREATED, reverse: true) {\n        nodes {\n          ...GenderArrivalProduct\n        }\n      }\n    }\n  }\n': {
    return: NewArrivalsByGenderQuery;
    variables: NewArrivalsByGenderQueryVariables;
  };
  '#graphql\n  query HomeArticles($country: CountryCode, $language: LanguageCode)\n    @inContext(country: $country, language: $language) {\n    articles(first: 8, sortKey: PUBLISHED_AT, reverse: true) {\n      nodes {\n        id\n        title\n        handle\n        excerpt\n        publishedAt\n        blog {\n          handle\n        }\n        image {\n          id\n          altText\n          url\n          width\n          height\n        }\n      }\n    }\n  }\n': {
    return: HomeArticlesQuery;
    variables: HomeArticlesQueryVariables;
  };
  '#graphql\n  query CartBestSellers($country: CountryCode, $language: LanguageCode)\n    @inContext(country: $country, language: $language) {\n    collection(handle: "best-sellers") {\n      products(first: 24) {\n        nodes {\n          id\n          title\n          handle\n          vendor\n          publishedAt\n          productType\n          category {\n            name\n          }\n          groupName: metafield(namespace: "custom", key: "group_name") {\n            value\n          }\n          priceRange {\n            minVariantPrice {\n              amount\n              currencyCode\n            }\n          }\n          featuredImage {\n            id\n            url\n            altText\n            width\n            height\n          }\n          # Best Seller badge and sale campaign — see ProductItem.tsx.\n          collections(first: 15) {\n            nodes {\n              id\n              handle\n            }\n          }\n          selectedOrFirstAvailableVariant {\n            id\n            availableForSale\n            price {\n              amount\n              currencyCode\n            }\n            compareAtPrice {\n              amount\n              currencyCode\n            }\n          }\n        }\n      }\n    }\n  }\n': {
    return: CartBestSellersQuery;
    variables: CartBestSellersQueryVariables;
  };
  '#graphql\n  query MenuTopEngagementRings($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    products(\n      first: 3\n      sortKey: BEST_SELLING\n      query: "tag:\'Top showing rings\' available_for_sale:true"\n    ) {\n      nodes {\n        id\n        title\n        handle\n        options {\n          name\n          optionValues {\n            name\n          }\n        }\n        featuredImage {\n          id\n          url\n          altText\n          width\n          height\n        }\n        priceRange {\n          minVariantPrice {\n            amount\n            currencyCode\n          }\n        }\n        media(first: 20) {\n          nodes {\n            alt\n            ... on MediaImage {\n              image {\n                id\n                url\n                altText\n                width\n                height\n              }\n            }\n          }\n        }\n        variants(first: 10) {\n          nodes {\n            selectedOptions {\n              name\n              value\n            }\n            price {\n              amount\n              currencyCode\n            }\n          }\n        }\n      }\n    }\n  }\n': {
    return: MenuTopEngagementRingsQuery;
    variables: MenuTopEngagementRingsQueryVariables;
  };
  '#graphql\n  query MenuTagProducts($q: String!, $country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    products(first: 3, sortKey: BEST_SELLING, query: $q) {\n      nodes {\n        id\n        title\n        handle\n        featuredImage {\n          id\n          url\n          altText\n          width\n          height\n        }\n        priceRange {\n          minVariantPrice {\n            amount\n            currencyCode\n          }\n        }\n      }\n    }\n  }\n': {
    return: MenuTagProductsQuery;
    variables: MenuTagProductsQueryVariables;
  };
  '#graphql\n        fragment ProductNode on Product {\n          id\n          title\n          handle\n          # Products sharing a group name show once — see groupProducts.\n          groupName: metafield(namespace: "custom", key: "group_name") {\n            value\n          }\n          tags\n          # Card badges. Tags drive Karat/Diamond and best-sellers\n          # membership drives Best Seller. See cardBadges() in\n          # ProductItem.tsx for why only those, and only from here.\n          tags\n          collections(first: 15) {\n            nodes {\n              handle\n            }\n          }\n          selectedOrFirstAvailableVariant {\n            id\n            availableForSale\n            # Card badges: a Sale badge must come from a real\n            # compare-at price, never from a tag someone typed.\n            price {\n              amount\n              currencyCode\n            }\n            compareAtPrice {\n              amount\n              currencyCode\n            }\n          }\n          variants(first: 1) {\n            nodes {\n              id\n              availableForSale\n            }\n          }\n          priceRange {\n            minVariantPrice {\n              amount\n              currencyCode\n            }\n          }\n          featuredImage {\n            id\n            url\n            altText\n            width\n            height\n          }\n        }\n\n        query CollectionProducts($q: String, $country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {\n          products(first: 48, query: $q) {\n            nodes {\n              ...ProductNode\n            }\n          }\n        }\n      ': {
    return: CollectionProductsQuery;
    variables: CollectionProductsQueryVariables;
  };
  '#graphql\n        query MenuDisplayProducts($handle: String!, $country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {\n          collection(handle: $handle) {\n            products(first: 100) {\n              nodes {\n                id\n                title\n                handle\n                # Products sharing a group name show once — see groupProducts.\n                groupName: metafield(namespace: "custom", key: "group_name") {\n                  value\n                }\n                priceRange {\n                  minVariantPrice {\n                    amount\n                    currencyCode\n                  }\n                }\n                featuredImage {\n                  id\n                  url\n                  altText\n                  width\n                  height\n                }\n                collections(first: 50) {\n                  nodes {\n                    handle\n                  }\n                }\n              }\n            }\n          }\n        }\n      ': {
    return: MenuDisplayProductsQuery;
    variables: MenuDisplayProductsQueryVariables;
  };
  '#graphql\n      fragment ProductNode on Product {\n        id\n        title\n        handle\n        # Products sharing a group name show once — see groupProducts.\n        groupName: metafield(namespace: "custom", key: "group_name") {\n          value\n        }\n        tags\n        # Card badges. Tags drive Karat/Diamond and best-sellers\n        # membership drives Best Seller. See cardBadges() in\n        # ProductItem.tsx for why only those, and only from here.\n        tags\n        collections(first: 15) {\n          nodes {\n            handle\n          }\n        }\n        selectedOrFirstAvailableVariant {\n          id\n          availableForSale\n          # Card badges: a Sale badge must come from a real\n          # compare-at price, never from a tag someone typed.\n          price {\n            amount\n            currencyCode\n          }\n          compareAtPrice {\n            amount\n            currencyCode\n          }\n        }\n        variants(first: 1) {\n          nodes {\n            id\n            availableForSale\n          }\n        }\n        priceRange {\n          minVariantPrice {\n            amount\n            currencyCode\n          }\n        }\n        featuredImage {\n          id\n          url\n          altText\n          width\n          height\n        }\n      }\n\n      query CollectionByHandle($handle: String!, $country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {\n        collection(handle: $handle) {\n          image {\n            url\n            altText\n          }\n          products(first: 48, filters: {available: true}) {\n            nodes {\n              ...ProductNode\n            }\n          }\n        }\n      }\n    ': {
    return: CollectionByHandleQuery;
    variables: CollectionByHandleQueryVariables;
  };
  '#graphql\n  query RecentlyViewed(\n    $ids: [ID!]!\n    $country: CountryCode\n    $language: LanguageCode\n  ) @inContext(country: $country, language: $language) {\n    nodes(ids: $ids) {\n      ... on Product {\n        id\n        title\n        handle\n        # New Arrival badge — see cardBadges() in ProductItem.tsx.\n        publishedAt\n        # Canonical card link — see productCanonicalPath.\n        productType\n        category {\n          name\n        }\n        priceRange {\n          minVariantPrice {\n            amount\n            currencyCode\n          }\n        }\n        featuredImage {\n          id\n          url\n          altText\n          width\n          height\n        }\n        # Best Seller badge — see cardBadges() in ProductItem.tsx.\n        collections(first: 15) {\n          nodes {\n            handle\n          }\n        }\n        selectedOrFirstAvailableVariant {\n          id\n          availableForSale\n          price {\n            amount\n            currencyCode\n          }\n          compareAtPrice {\n            amount\n            currencyCode\n          }\n        }\n      }\n    }\n  }\n': {
    return: RecentlyViewedQuery;
    variables: RecentlyViewedQueryVariables;
  };
  '#graphql\n  query Article(\n    $articleHandle: String!\n    $country: CountryCode\n    $language: LanguageCode\n  ) @inContext(language: $language, country: $country) {\n    blogs(first: 1) {\n      nodes {\n        handle\n        articleByHandle(handle: $articleHandle) {\n          handle\n          title\n          contentHtml\n          publishedAt\n          tags\n          author: authorV2 {\n            name\n          }\n          image {\n            id\n            altText\n            url\n            width\n            height\n          }\n          seo {\n            description\n            title\n          }\n        }\n      }\n    }\n  }\n': {
    return: ArticleQuery;
    variables: ArticleQueryVariables;
  };
  '#graphql\n  #graphql\n  fragment MoneyProductItem on MoneyV2 {\n    amount\n    currencyCode\n  }\n  fragment ProductItem on Product {\n    id\n    handle\n    title\n    # New Arrival badge — see cardBadges() in ProductItem.tsx.\n    publishedAt\n    # Products sharing a group name render as one card — see groupProducts.\n    groupName: metafield(namespace: "custom", key: "group_name") {\n      value\n    }\n    # Only used to resolve each product card\'s collection-nested link path\n    # (productCanonicalPath). Without them that falls back to the flat\n    # /products/<handle>, which serves the product too.\n    productType\n    category {\n      name\n    }\n    featuredImage {\n      id\n      altText\n      url\n      width\n      height\n    }\n    # Hover video — see CardVideo in ProductItem.tsx. Aliased so it can\'t\n    # clash with the media(first: 25) some card queries select alongside this\n    # fragment. Store videos sit third in the gallery, so five covers them.\n    # ExternalVideo is the YouTube embed most products use.\n    cardVideo: media(first: 5) {\n      nodes {\n        # Metal tag (t4optionN_M), matched to the card photo.\n        alt\n        ... on Video {\n          sources {\n            url\n            mimeType\n            height\n          }\n        }\n        ... on ExternalVideo {\n          embedUrl\n          host\n        }\n      }\n    }\n    # Card badges. Tags drive Karat/Diamond and best-sellers\n    # membership drives Best Seller. See cardBadges() in\n    # ProductItem.tsx for why only those, and only from here.\n    tags\n    collections(first: 15) {\n      nodes {\n        id\n        handle\n      }\n    }\n    selectedOrFirstAvailableVariant {\n      id\n      availableForSale\n      # The one real identifier in the ItemList\'s Product nodes — what an\n      # agent or a feed matches this piece by when the title is ambiguous.\n      # See collectionItemListJsonLd.\n      sku\n      # Card badges: a Sale badge must come from a real\n      # compare-at price, never from a tag someone typed.\n      price {\n        amount\n        currencyCode\n      }\n      compareAtPrice {\n        amount\n        currencyCode\n      }\n    }\n    priceRange {\n      minVariantPrice {\n        ...MoneyProductItem\n      }\n      maxVariantPrice {\n        ...MoneyProductItem\n      }\n    }\n  }\n\n  query GuideCollection(\n    $handle: String!\n    $country: CountryCode\n    $language: LanguageCode\n  ) @inContext(country: $country, language: $language) {\n    collection(handle: $handle) {\n      handle\n      title\n      products(first: 8) {\n        nodes {\n          ...ProductItem\n        }\n      }\n    }\n  }\n': {
    return: GuideCollectionQuery;
    variables: GuideCollectionQueryVariables;
  };
  '#graphql\n  query ArticleUpdated {\n    sitemap(type: ARTICLE) {\n      resources(page: 1) {\n        items {\n          handle\n          updatedAt\n        }\n      }\n    }\n  }\n': {
    return: ArticleUpdatedQuery;
    variables: ArticleUpdatedQueryVariables;
  };
  '#graphql\n  query BlogArticles(\n    $country: CountryCode\n    $language: LanguageCode\n  ) @inContext(country: $country, language: $language) {\n    blogs(first: 1) {\n      nodes {\n        title\n        handle\n        seo {\n          title\n          description\n        }\n        # ponytail: all posts at once; past 250 this needs paging again.\n        articles(first: 250, sortKey: PUBLISHED_AT, reverse: true) {\n          nodes {\n            ...ArticleItem\n          }\n        }\n      }\n    }\n  }\n  fragment ArticleItem on Article {\n    author: authorV2 {\n      name\n    }\n    contentHtml\n    excerpt\n    handle\n    id\n    image {\n      id\n      altText\n      url\n      width\n      height\n    }\n    publishedAt\n    title\n  }\n': {
    return: BlogArticlesQuery;
    variables: BlogArticlesQueryVariables;
  };
  '#graphql\n  fragment ChristmasCollection on Collection {\n    handle\n    image {\n      id\n      url\n      altText\n      width\n      height\n    }\n  }\n  query ChristmasLanding($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    engagement_rings: collection(handle: "engagement-rings") {\n      ...ChristmasCollection\n    }\n    top_engagement_rings: products(first: 40, query: "tag:\'Top showing rings\'") {\n      nodes {\n        ...ProductItem\n      }\n    }\n    rings: collection(handle: "rings") {\n      ...ChristmasCollection\n    }\n    top_rings: products(first: 40, query: "tag:\'top showing gold rings\'") {\n      nodes {\n        ...ProductItem\n      }\n    }\n    chains: collection(handle: "chains") {\n      ...ChristmasCollection\n    }\n    top_chains: products(first: 40, query: "tag:\'chain top showing\'") {\n      nodes {\n        ...ProductItem\n      }\n    }\n    pendants: collection(handle: "pendants") {\n      ...ChristmasCollection\n    }\n    top_pendants: products(first: 40, query: "tag:\'top showing pendant\'") {\n      nodes {\n        ...ProductItem\n      }\n    }\n    earrings: collection(handle: "earrings") {\n      ...ChristmasCollection\n    }\n    top_earrings: products(first: 40, query: "tag:\'top showing earring\'") {\n      nodes {\n        ...ProductItem\n      }\n    }\n    bracelets: collection(handle: "bracelets") {\n      ...ChristmasCollection\n    }\n    top_bracelets: products(first: 40, query: "tag:\'top showing bracelet\'") {\n      nodes {\n        ...ProductItem\n      }\n    }\n    diamond: collection(handle: "diamond") {\n      ...ChristmasCollection\n    }\n    top_diamond: products(first: 40, query: "tag:\'top showing diamond\'") {\n      nodes {\n        ...ProductItem\n      }\n    }\n  }\n  #graphql\n  fragment MoneyProductItem on MoneyV2 {\n    amount\n    currencyCode\n  }\n  fragment ProductItem on Product {\n    id\n    handle\n    title\n    # New Arrival badge — see cardBadges() in ProductItem.tsx.\n    publishedAt\n    # Products sharing a group name render as one card — see groupProducts.\n    groupName: metafield(namespace: "custom", key: "group_name") {\n      value\n    }\n    # Only used to resolve each product card\'s collection-nested link path\n    # (productCanonicalPath). Without them that falls back to the flat\n    # /products/<handle>, which serves the product too.\n    productType\n    category {\n      name\n    }\n    featuredImage {\n      id\n      altText\n      url\n      width\n      height\n    }\n    # Hover video — see CardVideo in ProductItem.tsx. Aliased so it can\'t\n    # clash with the media(first: 25) some card queries select alongside this\n    # fragment. Store videos sit third in the gallery, so five covers them.\n    # ExternalVideo is the YouTube embed most products use.\n    cardVideo: media(first: 5) {\n      nodes {\n        # Metal tag (t4optionN_M), matched to the card photo.\n        alt\n        ... on Video {\n          sources {\n            url\n            mimeType\n            height\n          }\n        }\n        ... on ExternalVideo {\n          embedUrl\n          host\n        }\n      }\n    }\n    # Card badges. Tags drive Karat/Diamond and best-sellers\n    # membership drives Best Seller. See cardBadges() in\n    # ProductItem.tsx for why only those, and only from here.\n    tags\n    collections(first: 15) {\n      nodes {\n        id\n        handle\n      }\n    }\n    selectedOrFirstAvailableVariant {\n      id\n      availableForSale\n      # The one real identifier in the ItemList\'s Product nodes — what an\n      # agent or a feed matches this piece by when the title is ambiguous.\n      # See collectionItemListJsonLd.\n      sku\n      # Card badges: a Sale badge must come from a real\n      # compare-at price, never from a tag someone typed.\n      price {\n        amount\n        currencyCode\n      }\n      compareAtPrice {\n        amount\n        currencyCode\n      }\n    }\n    priceRange {\n      minVariantPrice {\n        ...MoneyProductItem\n      }\n      maxVariantPrice {\n        ...MoneyProductItem\n      }\n    }\n  }\n\n': {
    return: ChristmasLandingQuery;
    variables: ChristmasLandingQueryVariables;
  };
  '#graphql\n  fragment MenuHandles on Menu {\n    items {\n      url\n    }\n  }\n  query CategoryMenus($country: CountryCode, $language: LanguageCode)\n    @inContext(country: $country, language: $language) {\n    chainsGroup1: menu(handle: "chains-copy-copy-1") { ...MenuHandles }\n    chainsGroup2: menu(handle: "chains-copy-copy") { ...MenuHandles }\n    chainsGroup3: menu(handle: "chains-copy") { ...MenuHandles }\n    braceletsMenu: menu(handle: "bracelets-1") { ...MenuHandles }\n    earringsMenu: menu(handle: "earrings") { ...MenuHandles }\n    pendantsMenu: menu(handle: "pendants") { ...MenuHandles }\n    chainWithPendantMenu: menu(handle: "chain-with-pendant") { ...MenuHandles }\n    diamondMenu: menu(handle: "diamond") { ...MenuHandles }\n    engagementRingsMenu: menu(handle: "engagement-rings") { ...MenuHandles }\n    ringsMenu: menu(handle: "rings") { ...MenuHandles }\n  }\n': {
    return: CategoryMenusQuery;
    variables: CategoryMenusQueryVariables;
  };
  '#graphql\n  #graphql\n  fragment CollectionContent on Collection {\n    collectionFaqs: metafield(namespace: "custom", key: "collections_faqs") {\n      # Today this is a metaobject reference and value is just the gid. If the\n      # metafield is ever retyped to a plain json one holding the array itself,\n      # value carries it and the loader reads that instead.\n      value\n      reference {\n        ... on Metaobject {\n          handle\n          fields {\n            key\n            value\n          }\n        }\n      }\n    }\n  }\n\n  query ParentCollectionContent(\n    $handle: String!\n    $country: CountryCode\n    $language: LanguageCode\n  ) @inContext(country: $country, language: $language) {\n    collection(handle: $handle) {\n      handle\n      ...CollectionContent\n    }\n  }\n': {
    return: ParentCollectionContentQuery;
    variables: ParentCollectionContentQueryVariables;
  };
  '#graphql\n  query CollectionFacetIndex(\n    $handle: String!\n    $country: CountryCode\n    $language: LanguageCode\n    $filters: [ProductFilter!]\n    $sortKey: ProductCollectionSortKeys\n    $reverse: Boolean\n    $after: String\n  ) @inContext(country: $country, language: $language) {\n    collection(handle: $handle) {\n      products(\n        first: 250,\n        after: $after,\n        filters: $filters,\n        sortKey: $sortKey,\n        reverse: $reverse\n      ) {\n        nodes {\n          id\n          handle\n          title\n          groupName: metafield(namespace: "custom", key: "group_name") {\n            value\n          }\n          options {\n            name\n            optionValues {\n              name\n            }\n          }\n          # Style is membership of the style collections. Twelve is the most\n          # any product is in today.\n          collections(first: 30) {\n            nodes {\n              handle\n            }\n          }\n          # Type: the sub-type rules in facets SUB_TYPES.\n          tags\n        }\n        pageInfo {\n          hasNextPage\n          endCursor\n        }\n      }\n    }\n  }\n': {
    return: CollectionFacetIndexQuery;
    variables: CollectionFacetIndexQueryVariables;
  };
  '#graphql\n  #graphql\n  fragment MoneyProductItem on MoneyV2 {\n    amount\n    currencyCode\n  }\n  fragment ProductItem on Product {\n    id\n    handle\n    title\n    # New Arrival badge — see cardBadges() in ProductItem.tsx.\n    publishedAt\n    # Products sharing a group name render as one card — see groupProducts.\n    groupName: metafield(namespace: "custom", key: "group_name") {\n      value\n    }\n    # Only used to resolve each product card\'s collection-nested link path\n    # (productCanonicalPath). Without them that falls back to the flat\n    # /products/<handle>, which serves the product too.\n    productType\n    category {\n      name\n    }\n    featuredImage {\n      id\n      altText\n      url\n      width\n      height\n    }\n    # Hover video — see CardVideo in ProductItem.tsx. Aliased so it can\'t\n    # clash with the media(first: 25) some card queries select alongside this\n    # fragment. Store videos sit third in the gallery, so five covers them.\n    # ExternalVideo is the YouTube embed most products use.\n    cardVideo: media(first: 5) {\n      nodes {\n        # Metal tag (t4optionN_M), matched to the card photo.\n        alt\n        ... on Video {\n          sources {\n            url\n            mimeType\n            height\n          }\n        }\n        ... on ExternalVideo {\n          embedUrl\n          host\n        }\n      }\n    }\n    # Card badges. Tags drive Karat/Diamond and best-sellers\n    # membership drives Best Seller. See cardBadges() in\n    # ProductItem.tsx for why only those, and only from here.\n    tags\n    collections(first: 15) {\n      nodes {\n        id\n        handle\n      }\n    }\n    selectedOrFirstAvailableVariant {\n      id\n      availableForSale\n      # The one real identifier in the ItemList\'s Product nodes — what an\n      # agent or a feed matches this piece by when the title is ambiguous.\n      # See collectionItemListJsonLd.\n      sku\n      # Card badges: a Sale badge must come from a real\n      # compare-at price, never from a tag someone typed.\n      price {\n        amount\n        currencyCode\n      }\n      compareAtPrice {\n        amount\n        currencyCode\n      }\n    }\n    priceRange {\n      minVariantPrice {\n        ...MoneyProductItem\n      }\n      maxVariantPrice {\n        ...MoneyProductItem\n      }\n    }\n  }\n\n  query CollectionProductsPage(\n    $handle: String!\n    $country: CountryCode\n    $language: LanguageCode\n    $filters: [ProductFilter!]\n    $sortKey: ProductCollectionSortKeys\n    $reverse: Boolean\n    $first: Int\n    $after: String\n  ) @inContext(country: $country, language: $language) {\n    collection(handle: $handle) {\n      products(\n        first: $first,\n        after: $after,\n        filters: $filters,\n        sortKey: $sortKey,\n        reverse: $reverse\n      ) {\n        nodes {\n          ...ProductItem\n        }\n        # Same four fields the first page returns, so the walked-to pageInfo\n        # is interchangeable with it rather than a narrower shape the grid\n        # would have to special-case.\n        pageInfo {\n          hasPreviousPage\n          hasNextPage\n          endCursor\n          startCursor\n        }\n      }\n    }\n  }\n': {
    return: CollectionProductsPageQuery;
    variables: CollectionProductsPageQueryVariables;
  };
  '#graphql\n  #graphql\n  fragment MoneyProductItem on MoneyV2 {\n    amount\n    currencyCode\n  }\n  fragment ProductItem on Product {\n    id\n    handle\n    title\n    # New Arrival badge — see cardBadges() in ProductItem.tsx.\n    publishedAt\n    # Products sharing a group name render as one card — see groupProducts.\n    groupName: metafield(namespace: "custom", key: "group_name") {\n      value\n    }\n    # Only used to resolve each product card\'s collection-nested link path\n    # (productCanonicalPath). Without them that falls back to the flat\n    # /products/<handle>, which serves the product too.\n    productType\n    category {\n      name\n    }\n    featuredImage {\n      id\n      altText\n      url\n      width\n      height\n    }\n    # Hover video — see CardVideo in ProductItem.tsx. Aliased so it can\'t\n    # clash with the media(first: 25) some card queries select alongside this\n    # fragment. Store videos sit third in the gallery, so five covers them.\n    # ExternalVideo is the YouTube embed most products use.\n    cardVideo: media(first: 5) {\n      nodes {\n        # Metal tag (t4optionN_M), matched to the card photo.\n        alt\n        ... on Video {\n          sources {\n            url\n            mimeType\n            height\n          }\n        }\n        ... on ExternalVideo {\n          embedUrl\n          host\n        }\n      }\n    }\n    # Card badges. Tags drive Karat/Diamond and best-sellers\n    # membership drives Best Seller. See cardBadges() in\n    # ProductItem.tsx for why only those, and only from here.\n    tags\n    collections(first: 15) {\n      nodes {\n        id\n        handle\n      }\n    }\n    selectedOrFirstAvailableVariant {\n      id\n      availableForSale\n      # The one real identifier in the ItemList\'s Product nodes — what an\n      # agent or a feed matches this piece by when the title is ambiguous.\n      # See collectionItemListJsonLd.\n      sku\n      # Card badges: a Sale badge must come from a real\n      # compare-at price, never from a tag someone typed.\n      price {\n        amount\n        currencyCode\n      }\n      compareAtPrice {\n        amount\n        currencyCode\n      }\n    }\n    priceRange {\n      minVariantPrice {\n        ...MoneyProductItem\n      }\n      maxVariantPrice {\n        ...MoneyProductItem\n      }\n    }\n  }\n\n  #graphql\n  fragment CollectionContent on Collection {\n    collectionFaqs: metafield(namespace: "custom", key: "collections_faqs") {\n      # Today this is a metaobject reference and value is just the gid. If the\n      # metafield is ever retyped to a plain json one holding the array itself,\n      # value carries it and the loader reads that instead.\n      value\n      reference {\n        ... on Metaobject {\n          handle\n          fields {\n            key\n            value\n          }\n        }\n      }\n    }\n  }\n\n  query Collection(\n    $handle: String!\n    $country: CountryCode\n    $language: LanguageCode\n    $filters: [ProductFilter!]\n    $sortKey: ProductCollectionSortKeys\n    $reverse: Boolean\n    $first: Int\n    $last: Int\n    $after: String\n  ) @inContext(country: $country, language: $language) {\n    collection(handle: $handle) {\n      id\n      handle\n      title\n      description\n      # Rendered on the page below the grid. The flat description above stays\n      # for meta tags; this keeps the editor\'s headings, lists and links so the\n      # copy can be laid out properly.\n      descriptionHtml\n      # Merchant-authored SEO overrides from the Shopify admin; these win over\n      # the raw title/description in the page\'s meta tags.\n      seo {\n        title\n        description\n      }\n      image {\n        url\n        altText\n        # width/height are for the share card, not the page: pageSeo needs them\n        # to tell a usable collection image from one too small to render as a\n        # large preview (rings.webp is 400x363) and fall back to the brand shot.\n        width\n        height\n      }\n      ...CollectionContent\n      products(\n        first: $first,\n        last: $last,\n        after: $after,\n        filters: $filters,\n        sortKey: $sortKey,\n        reverse: $reverse\n      ) {\n        filters {\n          id\n          label\n          type\n          values {\n            id\n            label\n            count\n            input\n          }\n        }\n        nodes {\n          ...ProductItem\n        }\n        pageInfo {\n          hasPreviousPage\n          hasNextPage\n          endCursor\n          startCursor\n        }\n      }\n      bestSelling: products(first: 8, sortKey: BEST_SELLING) {\n        nodes {\n          ...ProductItem\n        }\n      }\n    }\n  }\n': {
    return: CollectionQuery;
    variables: CollectionQueryVariables;
  };
  '#graphql\n  fragment CollectionTreeNode on Collection {\n    id\n    title\n    handle\n    image {\n      id\n      url\n      altText\n      width\n      height\n    }\n    products(first: 1) {\n      nodes {\n        featuredImage {\n          id\n          url\n          altText\n          width\n          height\n        }\n      }\n    }\n  }\n  query CollectionTreeBranch(\n    $handle: String!\n    $childIds: [ID!]!\n    $country: CountryCode\n    $language: LanguageCode\n  ) @inContext(country: $country, language: $language) {\n    collection(handle: $handle) {\n      ...CollectionTreeNode\n    }\n    nodes(ids: $childIds) {\n      __typename\n      ... on Collection {\n        ...CollectionTreeNode\n      }\n    }\n  }\n': {
    return: CollectionTreeBranchQuery;
    variables: CollectionTreeBranchQueryVariables;
  };
  '#graphql\n  query Page(\n    $language: LanguageCode,\n    $country: CountryCode,\n    $handle: String!\n  )\n  @inContext(language: $language, country: $country) {\n    page(handle: $handle) {\n      handle\n      id\n      title\n      body\n      seo {\n        description\n        title\n      }\n    }\n  }\n': {
    return: PageQuery;
    variables: PageQueryVariables;
  };
  '#graphql\n  fragment Policy on ShopPolicy {\n    body\n    handle\n    id\n    title\n    url\n  }\n  query Policy(\n    $country: CountryCode\n    $language: LanguageCode\n    $privacyPolicy: Boolean!\n    $refundPolicy: Boolean!\n    $shippingPolicy: Boolean!\n    $termsOfService: Boolean!\n  ) @inContext(language: $language, country: $country) {\n    shop {\n      privacyPolicy @include(if: $privacyPolicy) {\n        ...Policy\n      }\n      shippingPolicy @include(if: $shippingPolicy) {\n        ...Policy\n      }\n      termsOfService @include(if: $termsOfService) {\n        ...Policy\n      }\n      refundPolicy @include(if: $refundPolicy) {\n        ...Policy\n      }\n    }\n  }\n': {
    return: PolicyQuery;
    variables: PolicyQueryVariables;
  };
  '#graphql\n  query Product(\n    $country: CountryCode\n    $handle: String!\n    $language: LanguageCode\n    $selectedOptions: [SelectedOptionInput!]!\n  ) @inContext(country: $country, language: $language) {\n    product(handle: $handle) {\n      ...Product\n    }\n  }\n  #graphql\n  fragment Product on Product {\n    id\n    title\n    vendor\n    handle\n    productType\n    collections(first: 20) {\n      nodes { id handle }\n    }\n    # Drives the Picture Pendant photo upload — see isPicturePendantProduct.\n    tags\n    descriptionHtml\n    description\n    # VideoObject.uploadDate. See buildVideoJsonLd\'s caller for why this\n    # stands in for the real upload date.\n    publishedAt\n    encodedVariantExistence\n    encodedVariantAvailability\n    category {\n      name\n    }\n    faqs: metafield(namespace: "custom", key: "ai_faq") {\n      value\n    }\n    variantLabel: metafield(namespace: "custom", key: "variant_label") {\n      value\n    }\n    variantName: metafield(namespace: "custom", key: "variant_name") {\n      value\n    }\n    # Merchant-verified specifications. Missing values stay off the PDP; see\n    # merchantProductSpecRows. Never derive these facts from title or price.\n    stoneOriginType: metafield(namespace: "custom", key: "stone_origin_type") {\n      value\n    }\n    centerStoneWeight: metafield(namespace: "custom", key: "center_stone_weight") {\n      value\n    }\n    totalStoneWeight: metafield(namespace: "custom", key: "total_stone_weight") {\n      value\n    }\n    dimensions: metafield(namespace: "custom", key: "dimensions") {\n      value\n    }\n    certificateReport: metafield(namespace: "custom", key: "certificate_report") {\n      value\n    }\n    soldAs: metafield(namespace: "custom", key: "sold_as") {\n      value\n    }\n    # Keeps other products of this group out of the recommendation rail and\n    # the bundle partner — see groupProducts.\n    groupName: metafield(namespace: "custom", key: "group_name") {\n      value\n    }\n    variantGroup: metafield(namespace: "custom", key: "varianthandle") {\n      references(first: 30) {\n        nodes {\n          ... on Product {\n            handle\n            availableForSale\n            variantName: metafield(namespace: "custom", key: "variant_name") {\n              value\n            }\n          }\n        }\n      }\n    }\n    media(first: 25) {\n      nodes {\n        __typename\n        id\n        alt\n        mediaContentType\n        previewImage {\n          url\n        }\n        ... on MediaImage {\n          image {\n            id\n            url\n            altText\n            width\n            height\n          }\n        }\n        ... on Video {\n          sources {\n            url\n            mimeType\n          }\n        }\n        ... on ExternalVideo {\n          embedUrl\n        }\n      }\n    }\n    options {\n      name\n      optionValues {\n        name\n        firstSelectableVariant {\n          ...ProductVariant\n        }\n        swatch {\n          color\n          image {\n            previewImage {\n              url\n            }\n          }\n        }\n      }\n    }\n    selectedOrFirstAvailableVariant(selectedOptions: $selectedOptions, ignoreUnknownOptions: true, caseInsensitiveMatch: true) {\n      ...ProductVariant\n    }\n    adjacentVariants (selectedOptions: $selectedOptions) {\n      ...ProductVariant\n    }\n    seo {\n      description\n      title\n    }\n  }\n  #graphql\n  fragment ProductVariant on ProductVariant {\n    availableForSale\n    compareAtPrice {\n      amount\n      currencyCode\n    }\n    id\n    image {\n      __typename\n      id\n      url\n      altText\n      width\n      height\n    }\n    price {\n      amount\n      currencyCode\n    }\n    product {\n      title\n      handle\n    }\n    selectedOptions {\n      name\n      value\n    }\n    sku\n    title\n    unitPrice {\n      amount\n      currencyCode\n    }\n    weight\n    weightUnit\n    stoneOriginType: metafield(namespace: "custom", key: "stone_origin_type") {\n      value\n    }\n    centerStoneWeight: metafield(namespace: "custom", key: "center_stone_weight") {\n      value\n    }\n    totalStoneWeight: metafield(namespace: "custom", key: "total_stone_weight") {\n      value\n    }\n    dimensions: metafield(namespace: "custom", key: "dimensions") {\n      value\n    }\n    certificateReport: metafield(namespace: "custom", key: "certificate_report") {\n      value\n    }\n    soldAs: metafield(namespace: "custom", key: "sold_as") {\n      value\n    }\n  }\n\n\n': {
    return: ProductQuery;
    variables: ProductQueryVariables;
  };
  '#graphql\n  query VariantOptions(\n    $id: ID!\n    $country: CountryCode\n    $language: LanguageCode\n  ) @inContext(country: $country, language: $language) {\n    node(id: $id) {\n      ... on ProductVariant {\n        selectedOptions {\n          name\n          value\n        }\n        product {\n          handle\n        }\n      }\n    }\n  }\n': {
    return: VariantOptionsQuery;
    variables: VariantOptionsQueryVariables;
  };
  '#graphql\n  #graphql\n  fragment RecommendedItem on Product {\n    id\n    title\n    handle\n    # Products sharing a group name render as one card — see groupProducts.\n    groupName: metafield(namespace: "custom", key: "group_name") {\n      value\n    }\n    # New Arrival badge — see cardBadges() in ProductItem.tsx.\n    publishedAt\n    # Resolve each card\'s canonical /collections/<category>/products/<handle>\n    # link. Without them the card falls back to the flat path, which 301s.\n    productType\n    category {\n      name\n    }\n    priceRange {\n      minVariantPrice {\n        amount\n        currencyCode\n      }\n    }\n    featuredImage {\n      id\n      url\n      altText\n      width\n      height\n    }\n    # Hover video — see CardVideo in ProductItem.tsx.\n    cardVideo: media(first: 5) {\n      nodes {\n        # Metal tag (t4optionN_M), matched to the card photo.\n        alt\n        ... on Video {\n          sources {\n            url\n            mimeType\n            height\n          }\n        }\n        ... on ExternalVideo {\n          embedUrl\n          host\n        }\n      }\n    }\n    # Card badges. Tags drive Karat/Diamond and best-sellers\n    # membership drives Best Seller. See cardBadges() in\n    # ProductItem.tsx for why only those, and only from here.\n    tags\n    collections(first: 15) {\n      nodes {\n        id\n        handle\n      }\n    }\n    selectedOrFirstAvailableVariant {\n      id\n      availableForSale\n      # Card badges: a Sale badge must come from a real\n      # compare-at price, never from a tag someone typed.\n      price {\n        amount\n        currencyCode\n      }\n      compareAtPrice {\n        amount\n        currencyCode\n      }\n    }\n  }\n\n  query ProductRecommendations(\n    $productHandle: String\n    $country: CountryCode\n    $language: LanguageCode\n  ) @inContext(country: $country, language: $language) {\n    productRecommendations(productHandle: $productHandle) {\n      ...RecommendedItem\n    }\n  }\n': {
    return: ProductRecommendationsQuery;
    variables: ProductRecommendationsQueryVariables;
  };
  '#graphql\n  #graphql\n  fragment RecommendedItem on Product {\n    id\n    title\n    handle\n    # Products sharing a group name render as one card — see groupProducts.\n    groupName: metafield(namespace: "custom", key: "group_name") {\n      value\n    }\n    # New Arrival badge — see cardBadges() in ProductItem.tsx.\n    publishedAt\n    # Resolve each card\'s canonical /collections/<category>/products/<handle>\n    # link. Without them the card falls back to the flat path, which 301s.\n    productType\n    category {\n      name\n    }\n    priceRange {\n      minVariantPrice {\n        amount\n        currencyCode\n      }\n    }\n    featuredImage {\n      id\n      url\n      altText\n      width\n      height\n    }\n    # Hover video — see CardVideo in ProductItem.tsx.\n    cardVideo: media(first: 5) {\n      nodes {\n        # Metal tag (t4optionN_M), matched to the card photo.\n        alt\n        ... on Video {\n          sources {\n            url\n            mimeType\n            height\n          }\n        }\n        ... on ExternalVideo {\n          embedUrl\n          host\n        }\n      }\n    }\n    # Card badges. Tags drive Karat/Diamond and best-sellers\n    # membership drives Best Seller. See cardBadges() in\n    # ProductItem.tsx for why only those, and only from here.\n    tags\n    collections(first: 15) {\n      nodes {\n        id\n        handle\n      }\n    }\n    selectedOrFirstAvailableVariant {\n      id\n      availableForSale\n      # Card badges: a Sale badge must come from a real\n      # compare-at price, never from a tag someone typed.\n      price {\n        amount\n        currencyCode\n      }\n      compareAtPrice {\n        amount\n        currencyCode\n      }\n    }\n  }\n\n  query RecommendationTopUp(\n    $handle: String!\n    $country: CountryCode\n    $language: LanguageCode\n  ) @inContext(country: $country, language: $language) {\n    collection(handle: $handle) {\n      products(first: 48) {\n        nodes {\n          ...RecommendedItem\n        }\n      }\n    }\n  }\n': {
    return: RecommendationTopUpQuery;
    variables: RecommendationTopUpQueryVariables;
  };
  '#graphql\n  query BundlePartner(\n    $handle: String!\n    $country: CountryCode\n    $language: LanguageCode\n  ) @inContext(country: $country, language: $language) {\n    collection(handle: $handle) {\n      products(first: 250, sortKey: BEST_SELLING) {\n        nodes {\n          id\n          title\n          handle\n          collections(first: 20) {\n            nodes { id }\n          }\n          # Excludes the viewed product\'s own group — see loadBundlePartner.\n          groupName: metafield(namespace: "custom", key: "group_name") {\n            value\n          }\n          # Resolve the card\'s canonical /collections/<category>/products/<handle>\n          # link — same reason as the recommendations query above.\n          productType\n          category {\n            name\n          }\n          featuredImage {\n            url\n            altText\n          }\n          selectedOrFirstAvailableVariant {\n            id\n            availableForSale\n            title\n            price {\n              amount\n              currencyCode\n            }\n            compareAtPrice {\n              amount\n              currencyCode\n            }\n            image {\n              id\n              url\n              altText\n              width\n              height\n            }\n            selectedOptions {\n              name\n              value\n            }\n          }\n        }\n      }\n    }\n  }\n': {
    return: BundlePartnerQuery;
    variables: BundlePartnerQueryVariables;
  };
  '#graphql\n  query AjaxProduct($country: CountryCode, $language: LanguageCode, $handle: String!)\n  @inContext(country: $country, language: $language) {\n    product(handle: $handle) {\n      id\n      title\n      handle\n      descriptionHtml\n      vendor\n      productType\n      createdAt\n      updatedAt\n      publishedAt\n      options {\n        name\n        optionValues {\n          name\n        }\n      }\n      images(first: 100) {\n        nodes {\n          id\n          url\n          altText\n        }\n      }\n      variants(first: 100) {\n        nodes {\n          id\n          title\n          sku\n          availableForSale\n          requiresShipping\n          price {\n            amount\n            currencyCode\n          }\n          compareAtPrice {\n            amount\n            currencyCode\n          }\n          selectedOptions {\n            name\n            value\n          }\n          image {\n            id\n          }\n        }\n      }\n    }\n  }\n': {
    return: AjaxProductQuery;
    variables: AjaxProductQueryVariables;
  };
  '#graphql\n  query RegularSearch(\n    $country: CountryCode\n    $first: Int\n    $language: LanguageCode\n    $term: String!\n    $partialTerm: String!\n    $skuTerm: String!\n    $titleQuery: String!\n    $hasDecimal: Boolean!\n    $sortKey: SearchSortKeys\n    $reverse: Boolean\n  ) @inContext(country: $country, language: $language) {\n    pages: search(\n      query: $term,\n      types: [PAGE],\n      first: $first,\n    ) {\n      nodes {\n        ...on Page {\n          ...SearchPage\n        }\n      }\n    }\n    products: search(\n      first: $first,\n      query: $term,\n      sortKey: $sortKey,\n      reverse: $reverse,\n      types: [PRODUCT],\n      unavailableProducts: LAST,\n    ) {\n      nodes {\n        ...on Product {\n          ...SearchProduct\n        }\n      }\n    }\n    # Same wildcarded, in-progress-word pass the dropdown already runs (see\n    # QUICK_SEARCH_QUERY) — without it this page and the dropdown gather\n    # candidates two different ways for the identical term, so a product the\n    # dropdown found could be ranked outside this query\'s own top $first and\n    # never make it here. Unioned into the candidate pool before filtering,\n    # same as the dropdown does.\n    partial: search(\n      query: $partialTerm,\n      first: $first,\n      types: [PRODUCT],\n      unavailableProducts: LAST,\n    ) {\n      nodes {\n        ...on Product {\n          ...SearchProduct\n        }\n      }\n    }\n    # SKU is not one of the fields Shopify\'s plain-text search matches — a\n    # shopper pasting a SKU code got the same OR-every-word noise as a title\n    # search, with the actual product often not even in it. variants.sku: is\n    # the field-qualified query that actually reaches it; see regularSearch\n    # for how these results skip the word-matching filter everything else\n    # here goes through, since a SKU hit is already exact.\n    bySku: search(\n      query: $skuTerm,\n      first: 10,\n      types: [PRODUCT],\n      unavailableProducts: LAST,\n    ) {\n      nodes {\n        ...on Product {\n          ...SearchProduct\n        }\n      }\n    }\n    # Only for a decimal ("2.4"): search ranks the 2.4x titles among 1,000 loose\n    # hits, past the 250 fetched. This returns every one.\n    byTitle: products(first: $first, query: $titleQuery)\n      @include(if: $hasDecimal) {\n      nodes {\n        ...SearchProduct\n      }\n    }\n  }\n  #graphql\n  fragment SearchProduct on Product {\n    __typename\n    handle\n    id\n    # Campaign discounts are matched by collection ID, just like collection cards.\n    collections(first: 20) {\n      nodes {\n        id\n        handle\n      }\n    }\n    # Resolve each result\'s canonical /collections/<category>/products/<handle>\n    # link. Without them the card falls back to the flat path, which 301s.\n    productType\n    category {\n      name\n    }\n    publishedAt\n    # Products sharing a group name render as one card — see groupProducts.\n    groupName: metafield(namespace: "custom", key: "group_name") {\n      value\n    }\n    title\n    trackingParameters\n    vendor\n    featuredImage {\n      id\n      url\n      altText\n      width\n      height\n    }\n    priceRange {\n      minVariantPrice {\n        amount\n        currencyCode\n      }\n    }\n    selectedOrFirstAvailableVariant(\n      selectedOptions: []\n      ignoreUnknownOptions: true\n      caseInsensitiveMatch: true\n    ) {\n      id\n      image {\n        url\n        altText\n        width\n        height\n      }\n      price {\n        amount\n        currencyCode\n      }\n      compareAtPrice {\n        amount\n        currencyCode\n      }\n      selectedOptions {\n        name\n        value\n      }\n      product {\n        handle\n        title\n      }\n    }\n  }\n\n  #graphql\n  fragment SearchPage on Page {\n     __typename\n     handle\n    id\n    title\n    trackingParameters\n  }\n\n': {
    return: RegularSearchQuery;
    variables: RegularSearchQueryVariables;
  };
  '#graphql\n  query SearchIndex(\n    $country: CountryCode\n    $language: LanguageCode\n    $query: String!\n    $after: String\n  ) @inContext(country: $country, language: $language) {\n    # sortKey ID: the only order whose paging was complete. RELEVANCE dropped\n    # a quarter of the catalogue between pages.\n    products(first: 250, after: $after, query: $query, sortKey: ID) {\n      nodes {\n        id\n        handle\n        title\n        productType\n        category {\n          name\n        }\n        groupName: metafield(namespace: "custom", key: "group_name") {\n          value\n        }\n        options {\n          name\n          optionValues {\n            name\n            # The price the card shows once this metal is picked.\n            firstSelectableVariant {\n              price {\n                amount\n              }\n            }\n          }\n        }\n        collections(first: 30) {\n          nodes {\n            handle\n          }\n        }\n        selectedOrFirstAvailableVariant {\n          price {\n            amount\n          }\n        }\n        priceRange {\n          minVariantPrice {\n            amount\n          }\n        }\n      }\n      pageInfo {\n        hasNextPage\n        endCursor\n      }\n    }\n  }\n': {
    return: SearchIndexQuery;
    variables: SearchIndexQueryVariables;
  };
  '#graphql\n  query QuickSearch(\n    $country: CountryCode\n    $language: LanguageCode\n    $term: String!\n    $partialTerm: String!\n    $skuTerm: String!\n    $titleQuery: String!\n    $hasDecimal: Boolean!\n    $productCount: Int!\n  ) @inContext(country: $country, language: $language) {\n    products: search(\n      query: $term,\n      types: [PRODUCT],\n      first: $productCount,\n      unavailableProducts: LAST,\n    ) {\n      totalCount\n      nodes {\n        ...on Product {\n          ...PredictiveProduct\n        }\n      }\n    }\n    # Same search with the in-progress word wildcarded. Shopify matches whole\n    # tokens, so a shopper on their way to "oval" gets exactly zero results for\n    # "ova" — this alias is what keeps the list alive mid-word.\n    partial: search(\n      query: $partialTerm,\n      types: [PRODUCT],\n      first: $productCount,\n      unavailableProducts: LAST,\n    ) {\n      nodes {\n        ...on Product {\n          ...PredictiveProduct\n        }\n      }\n    }\n    # SKU is not a field Shopify\'s plain-text search matches — variants.sku:\n    # is (see skuQuery). A shopper who pastes a code deserves the same exact\n    # hit here as on the results page, not the OR-every-word noise everything\n    # above returns for it.\n    bySku: search(\n      query: $skuTerm,\n      types: [PRODUCT],\n      first: 10,\n      unavailableProducts: LAST,\n    ) {\n      nodes {\n        ...on Product {\n          ...PredictiveProduct\n        }\n      }\n    }\n    # Only for a decimal ("2.4"): search ranks the 2.4x titles among 1,000 loose\n    # hits, past the 250 fetched. This returns every one.\n    byTitle: products(first: $productCount, query: $titleQuery)\n      @include(if: $hasDecimal) {\n      nodes {\n        ...PredictiveProduct\n      }\n    }\n    predictiveSearch(\n      limit: 10,\n      limitScope: EACH,\n      query: $term,\n      types: [QUERY],\n    ) {\n      queries {\n        ...PredictiveQuery\n      }\n    }\n  }\n  #graphql\n  fragment PredictiveProduct on Product {\n    __typename\n    id\n    collections(first: 20) {\n      nodes {\n        id\n      }\n    }\n    title\n    handle\n    # Products sharing a group name show once — see groupProducts.\n    groupName: metafield(namespace: "custom", key: "group_name") {\n      value\n    }\n    # Resolve each suggestion\'s canonical\n    # /collections/<category>/products/<handle> link, so picking one out of the\n    # dropdown doesn\'t cost a redirect.\n    productType\n    category {\n      name\n    }\n    trackingParameters\n    selectedOrFirstAvailableVariant(\n      selectedOptions: []\n      ignoreUnknownOptions: true\n      caseInsensitiveMatch: true\n    ) {\n      id\n      image {\n        url\n        altText\n        width\n        height\n      }\n      compareAtPrice {\n        amount\n        currencyCode\n      }\n      price {\n        amount\n        currencyCode\n      }\n    }\n  }\n\n  #graphql\n  fragment PredictiveQuery on SearchQuerySuggestion {\n    __typename\n    text\n    styledText\n    trackingParameters\n  }\n\n': {
    return: QuickSearchQuery;
    variables: QuickSearchQueryVariables;
  };
  "#graphql\n  fragment WishlistProduct on Product {\n    id\n    title\n    handle\n    # New Arrival badge — see cardBadges() in ProductItem.tsx.\n    publishedAt\n    # Resolve each card's canonical /collections/<category>/products/<handle>\n    # link. Without them the card falls back to the flat path, which 301s.\n    productType\n    category {\n      name\n    }\n    priceRange {\n      minVariantPrice {\n        amount\n        currencyCode\n      }\n    }\n    featuredImage {\n      id\n      url\n      altText\n      width\n      height\n    }\n    # Card badges. Tags drive Karat/Diamond and best-sellers\n    # membership drives Best Seller. See cardBadges() in\n    # ProductItem.tsx for why only those, and only from here.\n    tags\n    collections(first: 15) {\n      nodes {\n        handle\n      }\n    }\n    selectedOrFirstAvailableVariant {\n      id\n      availableForSale\n      # Card badges: a Sale badge must come from a real\n      # compare-at price, never from a tag someone typed.\n      price {\n        amount\n        currencyCode\n      }\n      compareAtPrice {\n        amount\n        currencyCode\n      }\n    }\n  }\n  query WishlistProduct(\n    $handle: String!\n    $country: CountryCode\n    $language: LanguageCode\n  ) @inContext(country: $country, language: $language) {\n    product(handle: $handle) {\n      ...WishlistProduct\n    }\n  }\n": {
    return: WishlistProductQuery;
    variables: WishlistProductQueryVariables;
  };
}

interface GeneratedMutationTypes {
  '#graphql\n  mutation NewsletterSubscribe($input: CustomerCreateInput!) {\n    customerCreate(input: $input) {\n      customer {\n        id\n      }\n      customerUserErrors {\n        code\n        message\n      }\n    }\n  }\n': {
    return: NewsletterSubscribeMutation;
    variables: NewsletterSubscribeMutationVariables;
  };
}

declare module '@shopify/hydrogen' {
  interface StorefrontQueries extends GeneratedQueryTypes {}
  interface StorefrontMutations extends GeneratedMutationTypes {}
}
