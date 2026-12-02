import { describe, it, expect } from 'vitest';
import { filterUsers } from './filterUsers';
import { Skill, User, Category } from '@/shared/types';
import { FiltersState } from '../model/filtersSlice';

import usersJson from '../../../../public/db/users.json';
import skillsJson from '../../../../public/db/skills.json';
import categoriesJson from '../../../../public/db/categories.json';

const users = usersJson as User[];
const skills = skillsJson as Skill[];
const categories = categoriesJson as Category[];

const baseFilters: FiltersState = {
  skillType: 'all',
  subcategoryIds: [],
  cityIds: [],
  gender: 'all',
  searchQuery: '',
};

const ids = (list: User[]) => list.map(u => u.id);

const subcategoryNameById = new Map<string, string>();
for (const cat of categories) {
  for (const sub of cat.subcategories) {
    subcategoryNameById.set(sub.id, sub.name);
  }
}

const teachersOf = (subcategoryId: string) =>
  users
    .filter(u =>
      skills.some(
        s => s.authorId === u.id && s.type === 'teach' && s.subcategoryId === subcategoryId,
      ),
    )
    .map(u => u.id)
    .sort();

const learnersOf = (subcategoryId: string) =>
  users
    .filter(u => u.wantsToLearn.includes(subcategoryId))
    .map(u => u.id)
    .sort();

const teachersAndLearnersOf = (subcategoryId: string) =>
  Array.from(new Set([...teachersOf(subcategoryId), ...learnersOf(subcategoryId)])).sort();

const learnersMatchingQuery = (query: string) => {
  const q = query.trim().toLowerCase();
  return users
    .filter(u =>
      u.wantsToLearn.some(id => {
        const name = subcategoryNameById.get(id);
        return name ? name.toLowerCase().includes(q) : false;
      }),
    )
    .map(u => u.id)
    .sort();
};

const teachersMatchingQuery = (query: string) => {
  const q = query.trim().toLowerCase();
  return users
    .filter(u =>
      skills.some(s => s.authorId === u.id && s.title.toLowerCase().includes(q)),
    )
    .map(u => u.id)
    .sort();
};

describe('filterUsers (на реальных моках)', () => {
  describe('пустые фильтры', () => {
    it('возвращает всех пользователей', () => {
      expect(filterUsers(users, skills, categories, baseFilters)).toEqual(users);
    });

    it('не мутирует входные массивы', () => {
      const usersCopy = structuredClone(users);
      const skillsCopy = structuredClone(skills);
      const categoriesCopy = structuredClone(categories);
      filterUsers(users, skills, categories, { ...baseFilters, skillType: 'teach' });
      expect(users).toEqual(usersCopy);
      expect(skills).toEqual(skillsCopy);
      expect(categories).toEqual(categoriesCopy);
    });
  });

  describe('skillType: teach — ищем того, кто может научить', () => {
    it('без подкатегорий оставляет всех, у кого есть хоть один teach-навык', () => {
      const res = filterUsers(users, skills, categories, { ...baseFilters, skillType: 'teach' });
      const expected = users
        .filter(u => skills.some(s => s.authorId === u.id && s.type === 'teach'))
        .map(u => u.id)
        .sort();
      expect(ids(res).sort()).toEqual(expected);
    });

    it('с подкатегорией music-and-sound — только учителя музыки', () => {
      const res = filterUsers(users, skills, categories, {
        ...baseFilters, skillType: 'teach', subcategoryIds: ['subcategory_music-and-sound'],
      });
      expect(ids(res).sort()).toEqual(teachersOf('subcategory_music-and-sound'));
    });

    it('с подкатегорией english — только учителя английского', () => {
      const res = filterUsers(users, skills, categories, {
        ...baseFilters, skillType: 'teach', subcategoryIds: ['subcategory_english'],
      });
      expect(ids(res).sort()).toEqual(teachersOf('subcategory_english'));
    });
  });

  describe('skillType: learn — ищем того, кто хочет научиться', () => {
    it('без подкатегорий оставляет всех с непустым wantsToLearn', () => {
      const res = filterUsers(users, skills, categories, { ...baseFilters, skillType: 'learn' });
      const expected = users.filter(u => u.wantsToLearn.length > 0).map(u => u.id).sort();
      expect(ids(res).sort()).toEqual(expected);
    });

    it('с подкатегорией music-and-sound — кто хочет учить музыку', () => {
      const res = filterUsers(users, skills, categories, {
        ...baseFilters, skillType: 'learn', subcategoryIds: ['subcategory_music-and-sound'],
      });
      expect(ids(res).sort()).toEqual(learnersOf('subcategory_music-and-sound'));
    });

    it('не пропускает пользователей с пустым wantsToLearn', () => {
      const res = filterUsers(users, skills, categories, { ...baseFilters, skillType: 'learn' });
      const noWishes = users.filter(u => u.wantsToLearn.length === 0).map(u => u.id);
      for (const id of noWishes) expect(ids(res)).not.toContain(id);
    });

    it('поиск по названию подкатегории из wantsToLearn', () => {
      const subId = users.flatMap(u => u.wantsToLearn)[0];
      expect(subId).toBeDefined();
      const name = subcategoryNameById.get(subId!)!;
      expect(name).toBeDefined();
      const needle = name.slice(0, 4);

      const res = filterUsers(users, skills, categories, {
        ...baseFilters, skillType: 'learn', searchQuery: needle,
      });
      expect(ids(res).sort()).toEqual(learnersMatchingQuery(needle));
    });

    it('поиск в learn не смотрит на skill.title', () => {
      const skillTitle = skills[0].title.slice(0, 5).toLowerCase();
      const res = filterUsers(users, skills, categories, {
        ...baseFilters, skillType: 'learn', searchQuery: skillTitle,
      });
      expect(ids(res).sort()).toEqual(learnersMatchingQuery(skillTitle));
    });
  });

  describe('skillType: all + подкатегории — объединение учителей и учеников', () => {
    it('music-and-sound: учит ИЛИ хочет учить', () => {
      const res = filterUsers(users, skills, categories, {
        ...baseFilters, skillType: 'all', subcategoryIds: ['subcategory_music-and-sound'],
      });
      expect(ids(res).sort()).toEqual(teachersAndLearnersOf('subcategory_music-and-sound'));
    });

    it('english: учит ИЛИ хочет учить', () => {
      const res = filterUsers(users, skills, categories, {
        ...baseFilters, skillType: 'all', subcategoryIds: ['subcategory_english'],
      });
      expect(ids(res).sort()).toEqual(teachersAndLearnersOf('subcategory_english'));
    });
  });

  describe('подкатегории: ИЛИ внутри группы', () => {
    it('несколько подкатегорий при teach — подходит любая', () => {
      const subs = ['subcategory_music-and-sound', 'subcategory_english'];
      const res = filterUsers(users, skills, categories, {
        ...baseFilters, skillType: 'teach', subcategoryIds: subs,
      });
      const expected = users
        .filter(u =>
          skills.some(
            s => s.authorId === u.id && s.type === 'teach' && subs.includes(s.subcategoryId),
          ),
        )
        .map(u => u.id)
        .sort();
      expect(ids(res).sort()).toEqual(expected);
    });
  });

  describe('города: ИЛИ внутри группы', () => {
    it('один город', () => {
      const city = users[0].cityId;
      const res = filterUsers(users, skills, categories, { ...baseFilters, cityIds: [city] });
      const expected = users.filter(u => u.cityId === city).map(u => u.id).sort();
      expect(ids(res).sort()).toEqual(expected);
    });

    it('несколько городов — из любого выбранного', () => {
      const cities = Array.from(new Set(users.map(u => u.cityId))).slice(0, 2);
      const res = filterUsers(users, skills, categories, { ...baseFilters, cityIds: cities });
      const expected = users.filter(u => cities.includes(u.cityId)).map(u => u.id).sort();
      expect(ids(res).sort()).toEqual(expected);
    });

    it('город без пользователей даёт []', () => {
      const res = filterUsers(users, skills, categories, {
        ...baseFilters, cityIds: ['city_does_not_exist'],
      });
      expect(res).toEqual([]);
    });
  });

  describe('пол (русские значения)', () => {
    it('женский', () => {
      const res = filterUsers(users, skills, categories, { ...baseFilters, gender: 'женский' });
      const expected = users.filter(u => u.gender === 'женский').map(u => u.id).sort();
      expect(ids(res).sort()).toEqual(expected);
    });

    it('мужской', () => {
      const res = filterUsers(users, skills, categories, { ...baseFilters, gender: 'мужской' });
      const expected = users.filter(u => u.gender === 'мужской').map(u => u.id).sort();
      expect(ids(res).sort()).toEqual(expected);
    });

    it('all — без ограничения', () => {
      const res = filterUsers(users, skills, categories, { ...baseFilters, gender: 'all' });
      expect(res).toEqual(users);
    });
  });

  describe('поиск: teach — по названию навыка', () => {
    it('находит по части названия (кириллица)', () => {
      const sample = skills.find(s => /[а-яё]/i.test(s.title));
      expect(sample).toBeDefined();
      const needle = sample!.title.slice(0, 5).toLowerCase();
      const res = filterUsers(users, skills, categories, {
        ...baseFilters, skillType: 'teach', searchQuery: needle,
      });
      expect(ids(res).sort()).toEqual(teachersMatchingQuery(needle));
    });

    it('без учёта регистра', () => {
      const sample = skills.find(s => /[а-яё]/i.test(s.title))!;
      const needle = sample.title.slice(0, 5);
      const lower = filterUsers(users, skills, categories, {
        ...baseFilters, skillType: 'teach', searchQuery: needle.toLowerCase(),
      });
      const upper = filterUsers(users, skills, categories, {
        ...baseFilters, skillType: 'teach', searchQuery: needle.toUpperCase(),
      });
      expect(ids(lower).sort()).toEqual(ids(upper).sort());
    });

    it('обрезает пробелы по краям', () => {
      const sample = skills.find(s => /[а-яё]/i.test(s.title))!;
      const needle = sample.title.slice(0, 5);
      const clean = filterUsers(users, skills, categories, {
        ...baseFilters, skillType: 'teach', searchQuery: needle,
      });
      const dirty = filterUsers(users, skills, categories, {
        ...baseFilters, skillType: 'teach', searchQuery: `  ${needle}  `,
      });
      expect(ids(dirty).sort()).toEqual(ids(clean).sort());
    });

    it('пустой запрос и пробелы не ограничивают', () => {
      expect(
        filterUsers(users, skills, categories, { ...baseFilters, skillType: 'teach', searchQuery: '' }),
      ).toEqual(
        filterUsers(users, skills, categories, { ...baseFilters, skillType: 'teach' }),
      );
      expect(
        filterUsers(users, skills, categories, { ...baseFilters, skillType: 'teach', searchQuery: '   ' }),
      ).toEqual(
        filterUsers(users, skills, categories, { ...baseFilters, skillType: 'teach' }),
      );
    });

    it('нет совпадений — []', () => {
      const res = filterUsers(users, skills, categories, {
        ...baseFilters, skillType: 'teach', searchQuery: 'zzzz_no_such_skill_zzzz',
      });
      expect(res).toEqual([]);
    });
  });

  describe('поиск: all — и по title, и по названию подкатегории из wantsToLearn', () => {
    it('находит по skill.title', () => {
      const sample = skills.find(s => /[а-яё]/i.test(s.title))!;
      const needle = sample.title.slice(0, 5).toLowerCase();
      const res = filterUsers(users, skills, categories, { ...baseFilters, searchQuery: needle });
      const expected = Array.from(new Set([
        ...teachersMatchingQuery(needle),
        ...learnersMatchingQuery(needle),
      ])).sort();
      expect(ids(res).sort()).toEqual(expected);
    });

    it('находит по названию подкатегории из wantsToLearn', () => {
      const subId = users.flatMap(u => u.wantsToLearn)[0]!;
      const name = subcategoryNameById.get(subId)!;
      const needle = name.slice(0, 4);

      const res = filterUsers(users, skills, categories, { ...baseFilters, searchQuery: needle });
      const expected = Array.from(new Set([
        ...teachersMatchingQuery(needle),
        ...learnersMatchingQuery(needle),
      ])).sort();
      expect(ids(res).sort()).toEqual(expected);
    });

    it('all даёт не меньше, чем learn или teach по отдельности', () => {
      const subId = users.flatMap(u => u.wantsToLearn)[0]!;
      const name = subcategoryNameById.get(subId)!;
      const needle = name.slice(0, 4);

      const all = filterUsers(users, skills, categories, { ...baseFilters, searchQuery: needle });
      const learn = filterUsers(users, skills, categories, {
        ...baseFilters, skillType: 'learn', searchQuery: needle,
      });
      const teach = filterUsers(users, skills, categories, {
        ...baseFilters, skillType: 'teach', searchQuery: needle,
      });

      expect(all.length).toBeGreaterThanOrEqual(learn.length);
      expect(all.length).toBeGreaterThanOrEqual(teach.length);
    });
  });

  describe('комбинация групп: И между группами', () => {
    it('город + пол + навык', () => {
      const sub = 'subcategory_music-and-sound';
      const teacherIds = teachersOf(sub);
      const city = users.find(u => teacherIds.includes(u.id))!.cityId;
      const res = filterUsers(users, skills, categories, {
        ...baseFilters, skillType: 'teach', subcategoryIds: [sub],
        cityIds: [city], gender: 'женский',
      });
      const expected = users
        .filter(
          u =>
            u.gender === 'женский' &&
            u.cityId === city &&
            skills.some(
              s => s.authorId === u.id && s.type === 'teach' && s.subcategoryId === sub,
            ),
        )
        .map(u => u.id)
        .sort();
      expect(ids(res).sort()).toEqual(expected);
    });

    it('противоречивые условия дают []', () => {
      const sub = 'subcategory_english';
      const teacherIds = teachersOf(sub);
      const cityWhereNone = Array.from(new Set(users.map(u => u.cityId))).find(
        c => !users.some(u => teacherIds.includes(u.id) && u.cityId === c),
      );
      if (!cityWhereNone) return;
      const res = filterUsers(users, skills, categories, {
        ...baseFilters, skillType: 'teach', subcategoryIds: [sub], cityIds: [cityWhereNone],
      });
      expect(res).toEqual([]);
    });
  });
});