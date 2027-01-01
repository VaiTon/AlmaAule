import type { UniversityPlannerClient } from './api';
import { CAL_MAP } from './cals.ts';

/** The classrooms of every calendar, each with the calendar it comes from. */
export async function getAllAule(client: UniversityPlannerClient) {
	const perCalendar = await Promise.all(
		CAL_MAP.map(async (cal) => {
			const aule = await client.getAule(cal.id);
			if ('error' in aule) {
				console.warn(`Failed to fetch aule for calendar ${cal.id}`, aule.error);
				return [];
			}
			return aule.map((aula) => ({ ...aula, calId: cal.id }));
		})
	);
	return perCalendar.flat();
}
