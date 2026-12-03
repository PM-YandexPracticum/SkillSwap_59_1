import { Outlet } from 'react-router-dom';

import { selectUsers } from '@/entities/user';
import { selectAuthUser } from '@/features/auth';
import { Header } from '@/widgets/Header';
import { Footer } from '@/widgets/Footer';
import { useAppSelector } from '@/store/hooks';

import styles from './MainLayout.module.css';

export function MainLayout() {
  const authUser = useAppSelector(selectAuthUser);
  const users = useAppSelector(selectUsers);
  const currentUser = authUser
    ? users.find((user) => user.id === authUser.id)
    : undefined;

  return (
    <div className={styles.layout}>
      <Header
        user={
          currentUser
            ? { name: currentUser.name, avatarUrl: currentUser.avatarUrl }
            : null
        }
      />
      
      <main className={styles.main}>
        <Outlet />
      </main>

      <Footer />
    </div>
  )
}
