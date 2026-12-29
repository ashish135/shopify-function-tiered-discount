import {
  DiscountClass,
  OrderDiscountSelectionStrategy,
  CartInput,
  CartLinesDiscountsGenerateRunResult,
} from "../generated/api";

const MIN_PRODUCT_COUNT = 2;
const DISCOUNT_PER_PRODUCT=5;
const MAX_DISCOUNT = 20;

export function cartLinesDiscountsGenerateRun(
  input: CartInput,
): CartLinesDiscountsGenerateRunResult {

  const uniqueProducts = new Set<string>();

  for (const line of input.cart.lines) {
    if (line.merchandise.__typename === "ProductVariant") {
      uniqueProducts.add(line.merchandise.product.id);
    }
  }

  const hasOrderDiscount =
    input.discount.discountClasses.includes(
      DiscountClass.Order
    );

  if (!hasOrderDiscount) {
    console.log("EXIT: Order discount class missing");
    return { operations: [] };
  }

  if (uniqueProducts.size < MIN_PRODUCT_COUNT) {
    console.log("EXIT: Minimum products not reached");
    return { operations: [] };
  }

  const discount = Math.min(
    uniqueProducts.size * DISCOUNT_PER_PRODUCT,
    MAX_DISCOUNT
  );

  const result = {
    operations: [
      {
        orderDiscountsAdd: {
          selectionStrategy: OrderDiscountSelectionStrategy.First,
          candidates: [
            {
              message: `${discount}% off for ${uniqueProducts.size} unique products`,
              value: {
                percentage: {
                  value: discount,
                },
              },
              targets: [
                {
                  orderSubtotal: {
                    excludedCartLineIds: [],
                  },
                },
              ],
            },
          ],
        },
      },
    ],
  };

  return result;
}