import { Category, Skill, User } from "@/shared/types";
import { FiltersState } from "../model/filtersSlice";


export function filterUsers(users: User[], skills: Skill[], categories: Category[], filters: FiltersState) {
  const query = filters.searchQuery.trim().toLowerCase();
  const { skillType, subcategoryIds, cityIds, gender } = filters;
  const hasSubs = subcategoryIds.length > 0;

  const skillsByAuthor = new Map<string, Skill[]>();
  for (const skill of skills) {
    const arr = skillsByAuthor.get(skill.authorId);
    if (arr) arr.push(skill);
    else skillsByAuthor.set(skill.authorId, [skill]);
  }

  const subcategoryNameById = new Map<string, string>();
  for (const cat of categories) {
    for (const sub of cat.subcategories) {
      subcategoryNameById.set(sub.id, sub.name);
    }
  }

  const canTeach = (userId: string) => {
    const list = skillsByAuthor.get(userId) ?? [];
    return hasSubs
      ? list.some(s => s.type === 'teach' && subcategoryIds.includes(s.subcategoryId))
      : list.some(s => s.type === 'teach');
  };

  const wantsToLearn = (user: User) => {
    return hasSubs
      ? user.wantsToLearn.some(id => subcategoryIds.includes(id))
      : user.wantsToLearn.length > 0;
  };

  const wantsToLearnMatchesQuery = (user: User) =>
    user.wantsToLearn.some((id) => {
      const name = subcategoryNameById.get(id);
      return name ? name.toLowerCase().includes(query) : false;
    });

  return users.filter((user) => {
    if (gender !== 'all' && user.gender !== gender) return false;
    if (cityIds.length > 0 && !cityIds.includes(user.cityId)) return false;

    
    if (skillType === 'teach') {
      if (!canTeach(user.id)) return false;

    } else if (skillType === 'learn') {
      if (!wantsToLearn(user)) return false;

    } else if (skillType === 'all' && hasSubs) {
      if (!canTeach(user.id) && !wantsToLearn(user)) return false;
    }

    if (query) {
      if (skillType === 'learn') {
        if (!wantsToLearnMatchesQuery(user)) return false;
      } else if (skillType === 'teach') {
        const list = skillsByAuthor.get(user.id) ?? [];
        if (!list.some((s) => s.title.toLowerCase().includes(query))) return false;
      } else {
        const list = skillsByAuthor.get(user.id) ?? [];
        const onTitle = list.some(s => s.title.toLowerCase().includes(query));
        const onWish = wantsToLearnMatchesQuery(user);
        if (!onTitle && !onWish) return false;
      }
    }

    return true;
  });
}