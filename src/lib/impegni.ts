import type { Aula, Impegno } from './api';
import dayjs from '#lib/dayjs.ts';

export function getActualImpegniAule(
	aule: Aula[],
	impegni: Impegno[],
	time: dayjs.Dayjs = dayjs()
) {
	// Pre-compute the target time in milliseconds to avoid repeated calls in the loop
	const timeMs = time.valueOf();

	return aule.map((aula) => ({
		aula,
		impegno: getImpegnoAula(impegni, aula, timeMs)
	}));
}

function getImpegnoAula(impegni: Impegno[], aula: Aula, timeMs: number): Impegno | undefined {
	return impegni.find(
		(impegno) =>
			impegno.aule.some((a) => a.id === aula.id) &&
			// Native Date comparison is significantly faster than creating dayjs objects in a tight loop
			new Date(impegno.dataInizio).getTime() < timeMs &&
			new Date(impegno.dataFine).getTime() > timeMs
	);
}

/** The event going on at the given time and the first one starting after it, in one classroom. */
export function getRoomStatus(impegni: Impegno[], time: Date) {
	const timeMs = time.getTime();
	const start = (impegno: Impegno) => new Date(impegno.dataInizio).getTime();
	const end = (impegno: Impegno) => new Date(impegno.dataFine).getTime();

	return {
		current: impegni.find((i) => start(i) <= timeMs && end(i) > timeMs),
		next: impegni.filter((i) => start(i) > timeMs).sort((a, b) => start(a) - start(b))[0]
	};
}

/** The name of an event, or why the classroom is unavailable. */
export function getEventTitle(impegno: Impegno) {
	return impegno.nome || impegno.causaleIndisponibilita || 'Unknown Event';
}
