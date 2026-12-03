import { Slider } from "@/shared/ui/Slider";
import cn from 'classnames'
import type { ReactNode } from 'react'

import styles from './SkillCard.module.css'

export type SkillCardProps = {
  title: string;
  description: string;
  images: string[];
  categoryName: string;
  subcategoryName: string;
  mainActions?: ReactNode;
  additionalActions?: ReactNode;
  unstyled?: boolean;
};

export function SkillCard(
  {
    title,
    description,
    images,
    categoryName,
    subcategoryName,
    mainActions,
    additionalActions,
    unstyled = false
  }: SkillCardProps ) {

  return (
    <div className={cn(styles.wrapper, !unstyled && styles.styled)}>

      <div className={styles.aboutSkill}>
        <p className={styles.title}>{title}</p>
        <p className={styles.subtitle}>{categoryName} / {subcategoryName}</p>
        <p>{description}</p>
        {mainActions && (
          <div className={styles.mainActions}>
            {mainActions}
          </div>
        )}
      </div>
      <div className={styles.rightColumn}>
        {additionalActions && (
          <div className={styles.additionalActions}>
            {additionalActions}
          </div>
        )}
        <div className={styles.sliderWrapper}>
          <Slider images={images}/>
        </div>
      </div>
    </div>
  )
}
