import { createUPClient, type Aula } from '#lib/api/index.ts';
import { getAllAule } from '#lib/aule.ts';
import type { PageLoad } from './$types';

export type CalendarAula = Aula & { calId: string; searchKey: string };

function deduplicate(aule: CalendarAula[]) {
	const auleMap = new Map<string, CalendarAula>();
	for (const aula of aule) {
		auleMap.set(aula.id, aula);
	}
	return Array.from(auleMap.values());
}

function addSearchKey(aula: Aula & { calId: string }): CalendarAula {
	const sortingName = [
		aula.relazioneEdificio.comune,
		aula.relazioneEdificio.via,
		aula.relazioneEdificio.descrizione,
		aula.relazioneEdificio.plesso,
		aula.unitaOrganizzativa?.descrizione,
		aula.descrizione
	]
		.filter(Boolean)
		.join(' - ');

	return { ...aula, searchKey: sortingName.toLowerCase() };
}

export const load: PageLoad = async ({ fetch }) => {
	const aule: Promise<CalendarAula[]> = getAllAule(createUPClient(fetch)).then((all) =>
		// Pre-sort the array using the searchKey
		deduplicate(all.map(addSearchKey)).sort((a, b) => a.searchKey.localeCompare(b.searchKey))
	);

	return { aule };
};
