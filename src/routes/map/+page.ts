import { createUPClient, type Edificio } from '#lib/api/index.ts';
import { getAllAule } from '#lib/aule.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch }) => {
	const edifici: Promise<Edificio[]> = getAllAule(createUPClient(fetch)).then((allAule) => {
		const edificiMap = new Map<string, Edificio>();

		for (const aula of allAule) {
			if (aula.relazioneEdificio && aula.relazioneEdificio.geo) {
				edificiMap.set(aula.relazioneEdificio.id, aula.relazioneEdificio);
			}
		}

		return Array.from(edificiMap.values()).sort((a, b) =>
			a.descrizione.localeCompare(b.descrizione)
		);
	});

	return { edifici };
};
