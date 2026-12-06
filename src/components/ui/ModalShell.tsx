import React from 'react';
import { motion } from 'motion/react';
import { useVfx } from '../vfx/VfxContext';
import { NinjaSagaFrame } from './NinjaSagaChrome';

interface ModalShellProps {
  title: string;
  subtitle?: string;
  emblem?: React.ReactNode;
  topTabs?: React.ReactNode;
  onClose: () => void;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
  maxWidthClass?: string;
  bodyClassName?: string;
  noBodyPadding?: boolean;
}

export const ModalShell: React.FC<ModalShellProps> = ({
  title,
  subtitle,
  emblem,
  topTabs,
  onClose,
  rightSlot,
  children,
  maxWidthClass = 'max-w-5xl',
  bodyClassName = '',
  noBodyPadding = false,
}) => {
  const { effectiveQuality } = useVfx();
  const noMotion = effectiveQuality === 'nonaktif';

  return (
    <motion.div
      initial={noMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#120904]/76 backdrop-blur-[1.5px] p-2.5 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <NinjaSagaFrame
        title={title}
        subtitle={subtitle}
        emblem={emblem}
        topTabs={topTabs}
        rightSlot={rightSlot}
        onClose={onClose}
        maxWidthClass={maxWidthClass}
        bodyClassName={bodyClassName}
        noBodyPadding={noBodyPadding}
        noMotion={noMotion}
      >
        {children}
      </NinjaSagaFrame>
    </motion.div>
  );
};
