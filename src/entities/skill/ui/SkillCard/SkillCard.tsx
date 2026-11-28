import { Slider } from "@/shared/ui/Slider";
import cn from 'classnames'

import styles from './SkillCard.module.css'
import { Button } from "@/shared/ui/Button";


export type SkillCardProps = {
  title: string;
  description: string;
  images: string[];
  categoryName: string;
  subcategoryName: string;
  isLiked: boolean;
  isExchangeOffered: boolean;
  onLikeClick: () => void;
  onExchangeClick: () => void;
};

export function SkillCard( 
  { 
    title, 
    description, 
    images, 
    categoryName, 
    subcategoryName, 
    isExchangeOffered, 
    isLiked, 
    onExchangeClick,
    onLikeClick 
  }: SkillCardProps ) {

  return (
    <div className={styles.wrapper}>
      
      <div className={styles.aboutSkill}>
        <p className={styles.title}>{title}</p>
        <p className={styles.subtitle}>{categoryName} / {subcategoryName}</p>
        <p>{description}</p>
        <Button
          className={cn(styles.button, isExchangeOffered ? styles.offered : styles.toOffer)}
          label={isExchangeOffered ? "Обмен предложен" : "Предложить обмен"}
          iconName={isExchangeOffered ? "clock" : undefined}
          mode={isExchangeOffered ? "secondary" : "primary"}
          onClick={onExchangeClick}
        />
      </div>
      <div className={styles.rightColumn}>
        <div className={styles.icons}>
          <Button
            className={styles.icon}
            label="Лайк"
            mode="icon"
            iconName={isLiked ? "heart-filled" : "heart"}
            isLabelHidden
            onClick={onLikeClick}
          />
          <Button
            className={styles.icon}
            label="Поделиться"
            mode="icon"
            iconName="share"
            isLabelHidden
            onClick={() => {}}
          />
          <Button
            className={styles.icon}
            label="Больше"
            mode="icon"
            iconName="more-square"
            isLabelHidden
            onClick={() => {}}
          />
        </div>
        <div className={styles.sliderWrapper}>
          <Slider images={images}/>
        </div> 
      </div>
    </div>
  )
}