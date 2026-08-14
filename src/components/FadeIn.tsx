import { ReactNode } from 'react';
import { motion, HTMLMotionProps } from 'motion/react';

export function FadeIn({
  children,
  delay = 0,
  className = '',
  direction = 'up',
  ...props
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
} & HTMLMotionProps<'div'>) {
  const directions = {
    up: { y: 40, x: 0 },
    down: { y: -40, x: 0 },
    left: { x: 40, y: 0 },
    right: { x: -40, y: 0 },
    none: { x: 0, y: 0 },
  };

  return (
    <motion.div
      initial={{
        opacity: 0,
        ...directions[direction],
      }}
      whileInView={{
        opacity: 1,
        x: 0,
        y: 0,
      }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{
        duration: 1,
        delay,
        ease: [0.21, 0.47, 0.32, 0.98], // elegant ease out
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}
