import { ArticulationCategory } from '../models/ArticulationCategory';
import { ArticulationItem } from '../models/ArticulationItem';
import { ARTICULATION_SEED } from './articulation.seed';

/**
 * Idempotent curriculum seed — safe to run on every boot.
 */
export async function seedArticulationCurriculum(): Promise<void> {
  for (const cat of ARTICULATION_SEED) {
    const [category] = await ArticulationCategory.findOrCreate({
      where: { slug: cat.slug },
      defaults: {
        slug: cat.slug,
        title: cat.title,
        type: cat.type,
        description: cat.description,
        sortOrder: cat.sortOrder,
      },
    });

    await category.update({
      title: cat.title,
      type: cat.type,
      description: cat.description,
      sortOrder: cat.sortOrder,
    });

    for (let i = 0; i < cat.items.length; i++) {
      const item = cat.items[i];
      const existing = await ArticulationItem.findOne({
        where: { categoryId: category.id, text: item.text },
      });

      const payload = {
        categoryId: category.id,
        text: item.text,
        ipa: item.ipa ?? null,
        tipMouthPosition: item.tipMouthPosition,
        tipNotes: item.tipNotes ?? null,
        exampleSentence: item.exampleSentence ?? null,
        difficulty: item.difficulty ?? 1,
        sortOrder: i + 1,
      };

      if (existing) {
        await existing.update(payload);
      } else {
        await ArticulationItem.create(payload);
      }
    }
  }

  console.log('[seed] Articulation curriculum ready');
}
