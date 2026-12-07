import { useEffect, useState } from 'react'
import { CardsSection } from '@/widgets/CardsSection'
import styles from './AboutProject.module.css'
import { DeveloperCard } from '@/shared/ui/DeveloperCard'
import { Developer } from '@/shared/types'

import { fetchDevelopers } from '@/api/developers'


export default function AboutProject() {

  const [developers, setDevelopers] = useState<Developer[]>([])

  useEffect(() => {
    fetchDevelopers().then(setDevelopers)
  }, [])

  return (
    <div className={styles.page}>
      <CardsSection
        title="Команда разработчиков SkillSwap"
        cardsClassName={styles.cardsDev}
      >
        {developers.map((developer) =>    
          <DeveloperCard
            key={developer.id}
            name={developer.name}
            role={developer.role}
            avatarUrl={developer.avatarUrl}
            aboutMe={developer.aboutMe}
            connectWithMe={developer.connectWithMe}
          />
        )}
      </CardsSection>
    </div>
  )
}