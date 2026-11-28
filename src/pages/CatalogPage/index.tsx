// TODO: реализовать страницу CatalogPage

import { AvatarUpload } from "@/shared/ui/AvatarUpload/AvatarUpload";
import { useState } from "react";

export default function CatalogPage() {
  const [avatar, setAvatar] = useState<string | null>(null);
  return (
    <main>
      <AvatarUpload 
        type='profile'
        value={avatar}
        onChange={setAvatar}
      />
      <h1>CatalogPage</h1>
      <p>Страница в разработке</p>
    </main>
  )
}
