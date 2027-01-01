<script lang="ts">
	import dayjs from '#lib/dayjs.ts';

	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import type { Impegno } from '#lib/api/index.ts';
	import { getEventTitle, getRoomStatus } from '#lib/impegni.ts';

	import { onMount } from 'svelte';
	import { SvelteURL } from 'svelte/reactivity';
	import { goto } from '$app/navigation';
	import MdiClockCheckOutline from '@iconify-svelte/mdi/clock-check-outline';

	let { data: pageData } = $props();
	let { cal, impegni } = $derived(pageData);

	// Representation of a resource (classroom)
	type Resource = { id: string; title: string };

	let showVacantOnly = $state(page.url.searchParams.get('vacant') === 'true');

	$effect(() => {
		const url = new SvelteURL(page.url.href);
		const currentSearch = page.url.search;
		if (showVacantOnly) {
			url.searchParams.set('vacant', 'true');
		} else {
			url.searchParams.delete('vacant');
		}
		if (url.search !== currentSearch) {
			void goto(url.href, { replace: true, reset: false });
		}
	});

	let resources: Resource[] = $derived.by(() => {
		const aule = pageData.aule;
		if ('error' in aule) {
			console.error('Could not get aule', aule.error);
			return [];
		}

		const mapped = aule.map((aula) => ({ id: aula.id, title: aula.descrizione }));
		return mapped.sort((a, b) => a.title.localeCompare(b.title));
	});

	let impegniByAula = $derived.by(() => {
		// eslint-disable-next-line svelte/prefer-svelte-reactivity
		const byAula = new Map<string, Impegno[]>();
		for (const impegno of impegni) {
			for (const aula of impegno.aule) {
				byAula.set(aula.id, [...(byAula.get(aula.id) ?? []), impegno]);
			}
		}
		return byAula;
	});

	function parseCustomTimeFromUrl(url: URL): Date | null {
		const timeParam = url.searchParams.get('time');
		if (!timeParam) return null;

		const parsed = dayjs(timeParam);
		return parsed.isValid() ? parsed.toDate() : null;
	}

	const customTime = parseCustomTimeFromUrl(new URL(page.url.href));
	let currentTime = $state(customTime || new Date());

	// Update current time every minute
	onMount(() => {
		if (customTime) return;
		const interval = setInterval(() => {
			currentTime = new Date();
		}, 60000); // Update every minute

		return () => clearInterval(interval);
	});

	const getStatus = (aulaId: string) => getRoomStatus(impegniByAula.get(aulaId) ?? [], currentTime);

	const formatTime = (date: string) => dayjs(date).format('HH:mm');

	let filteredResources = $derived(
		resources.filter((r) => !showVacantOnly || !getStatus(r.id).current)
	);
</script>

{#snippet roomCard(resource: Resource)}
	{const status = $derived(getStatus(resource.id))}
	<a
		href={resolve('/cal/[calId]/[aulaId]', {
			calId: page.params.calId!,
			aulaId: resource.id
		})}
		class={[
			'card border-2 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer',
			{
				'border-error bg-error/10': status.current,
				'border-success bg-success/10': !status.current
			}
		]}
	>
		<div class="card-body p-4">
			<h2 class="card-title text-base font-bold truncate" title={resource.title}>
				{resource.title}
			</h2>

			{#if status.current}
				<div class="mt-2">
					<div class="badge badge-sm mb-2">OCCUPIED</div>
					<p class="text-sm font-semibold truncate" title={getEventTitle(status.current)}>
						{getEventTitle(status.current)}
					</p>
					<p class="text-xs opacity-90 mt-1">
						Until {formatTime(status.current.dataFine)}
					</p>
				</div>
			{:else}
				<div class="mt-2">
					<div class="badge badge-sm mb-2">VACANT</div>
					{#if status.next}
						<p class="text-xs opacity-90 mt-1">
							Next: {formatTime(status.next.dataInizio)}
						</p>
						<p class="text-xs opacity-75 truncate" title={getEventTitle(status.next)}>
							{getEventTitle(status.next)}
						</p>
					{:else}
						<p class="text-xs opacity-90 mt-1">Vacant for the rest of the day</p>
					{/if}
				</div>
			{/if}
		</div>
	</a>
{/snippet}

<div class="mb-4 flex items-center gap-4">
	<a class="btn btn-primary" href={resolve('/')} aria-label="Back to home page"> ← Back </a>
	<h1 class="text-2xl font-bold">Room availability for {cal.name}</h1>
</div>

<div class="mb-6">
	<button
		class={[
			'btn btn-md gap-2 rounded-xl transition-all',
			showVacantOnly ? 'btn-success shadow-lg' : 'btn-outline btn-success'
		]}
		onclick={() => (showVacantOnly = !showVacantOnly)}
		aria-pressed={showVacantOnly}
	>
		<MdiClockCheckOutline class="w-5 h-5" />
		<span class="font-bold uppercase tracking-wide">Free Right Now</span>
		{#if showVacantOnly}
			<div class="badge badge-sm badge-ghost ml-1">Active</div>
		{/if}
	</button>
</div>

<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
	{#each filteredResources as resource (resource.id)}
		{@render roomCard(resource)}
	{/each}
</div>
