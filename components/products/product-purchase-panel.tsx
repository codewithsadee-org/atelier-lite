'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useState } from 'react';

import { EDITORIAL_EASE } from '@/components/motion/reveal';
import { Button } from '@/components/ui/button';
import { useCart } from '@/features/cart/cart-context';
import { MAX_CART_LINES } from '@/features/cart/types';
import { isValidQuantity, isValidVariant } from '@/features/catalogue/helpers';
import { MAX_ITEM_QUANTITY, type Product } from '@/features/catalogue/types';

import { QuantitySelector } from './quantity-selector';
import { VariantSelector } from './variant-selector';

type ProductPurchasePanelProps = {
  product: Product;
};

type ValidationErrors = {
  size?: string;
  color?: string;
};

export function ProductPurchasePanel({ product }: ProductPurchasePanelProps) {
  const { addItem } = useCart();
  const prefersReducedMotion = useReducedMotion();
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  function handleSizeChange(size: string) {
    setSelectedSize(size);
    setFeedback(null);
    setErrors((current) => ({ ...current, size: undefined }));
  }

  function handleColorChange(color: string) {
    setSelectedColor(color);
    setFeedback(null);
    setErrors((current) => ({ ...current, color: undefined }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: ValidationErrors = {};
    if (!selectedSize || !product.availableSizes.includes(selectedSize)) {
      nextErrors.size = 'Select a size before adding to cart.';
    }
    if (!selectedColor || !product.availableColors.includes(selectedColor)) {
      nextErrors.color = 'Select a colour before adding to cart.';
    }

    if (nextErrors.size || nextErrors.color) {
      setErrors(nextErrors);
      setFeedback(null);
      return;
    }

    if (
      !isValidVariant(product, selectedSize, selectedColor) ||
      !isValidQuantity(quantity)
    ) {
      setFeedback(null);
      return;
    }

    const result = addItem({
      productId: product.id,
      size: selectedSize,
      color: selectedColor,
      quantity,
    });

    setErrors({});
    if (result.reason === 'max-quantity') {
      setFeedback(
        `Already at the maximum of ${MAX_ITEM_QUANTITY} for ${product.name} (${selectedSize}, ${selectedColor}).`,
      );
      return;
    }

    if (result.reason === 'max-lines') {
      setFeedback(
        `Your cart is full (${MAX_CART_LINES} distinct items). Remove an item to add another.`,
      );
      return;
    }

    if (result.reason === 'capped') {
      setFeedback(
        `Added ${result.addedQuantity} × ${product.name} (${selectedSize}, ${selectedColor}) — maximum of ${MAX_ITEM_QUANTITY} per variant reached.`,
      );
      return;
    }

    setFeedback(
      `Added ${result.addedQuantity} × ${product.name} (${selectedSize}, ${selectedColor}) to your cart.`,
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className='flex flex-col gap-6'
    >
      <VariantSelector
        id='product-color'
        label='Colour'
        options={product.availableColors}
        value={selectedColor}
        onChange={handleColorChange}
        error={errors.color}
        showSwatches
      />

      <VariantSelector
        id='product-size'
        label='Size'
        options={product.availableSizes}
        value={selectedSize}
        onChange={handleSizeChange}
        error={errors.size}
      />

      <QuantitySelector
        value={quantity}
        onChange={(nextQuantity) => {
          setQuantity(nextQuantity);
          setFeedback(null);
        }}
        max={MAX_ITEM_QUANTITY}
      />

      <div className='flex flex-col gap-3 pt-1'>
        <Button
          type='submit'
          className='h-12 w-full rounded-none text-xs tracking-[0.18em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0'
        >
          Add to cart
        </Button>

        <AnimatePresence mode='wait'>
          {feedback ? (
            <motion.div
              key={feedback}
              role='status'
              aria-live='polite'
              initial={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }
              }
              transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
              className='flex flex-wrap items-center justify-between gap-3 border border-border bg-secondary px-4 py-3 text-sm leading-relaxed text-foreground'
            >
              <p>{feedback}</p>
              <Link
                href='/cart'
                className='font-medium underline underline-offset-4 hover:text-foreground/80'
              >
                View cart
              </Link>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </form>
  );
}
