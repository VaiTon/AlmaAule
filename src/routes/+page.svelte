<script lang="ts">
	import { resolve } from '$app/paths';
	import { CAL_MAP } from '#lib/cals.ts';
	import { favorites } from '#lib/states/favorites.svelte.ts';
</script>

<div class="prose md:mx-auto mx-4">
	<h1 class="text-3xl text-center font-bold">AlmaAule</h1>
	<p class="text-center font-semibold text-base text-warning">
		<strong>An unofficial tool created by the Unibo computer science community</strong>
	</p>
	<p>
		Welcome to <strong>AlmaAule</strong>, your tool for checking classroom availability and
		schedules.
	</p>
	<p>
		This website helps students and staff find <strong>vacant classrooms</strong> for studying, teaching,
		or events.
	</p>
	<p>
		We <strong>don't scrape</strong> websites. AlmaAule relies entirely on public APIs.
	</p>
	<p class="text-sm italic">
		Your browser fetches the data directly through HTTP requests. We don't handle the data; we just
		provide the interface. 😼
	</p>

	<hr />

	<div class="md:flex not-prose gap-4">
		<a href="#calendars" class="not-prose btn btn-primary grow max-md:w-full max-md:mb-4">
			Browse calendars 📅
		</a>
		<a href={resolve('/aule')} class="not-prose btn btn-secondary mx-auto grow max-md:w-full">
			Browse classrooms 📚
		</a>
	</div>

	<hr />

	<div class="alert alert-warning alert-outline">
		<span class="text-xl">⚠️</span>
		<div class="text-base-content">
			<div>
				<strong>Disclaimer:</strong>
			</div>
			<div>
				This service depends on public APIs and may become unavailable if those APIs change or are
				removed. We're not responsible for any inconvenience caused by service interruptions.
			</div>
		</div>
	</div>
	<p>
		AlmaAule is open source and available on <a href="https://github.com/VaiTon/uniboaule/">
			GitHub
		</a>. Feel free to contribute or use it as a base for your own project!
	</p>
	<hr />
</div>

{#if favorites.classrooms.length > 0}
	<h2 class="text-2xl text-center font-bold mt-16 mb-4">Quick access</h2>
	<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-8">
		{#each favorites.classrooms as { id, calId, name, buildingName } (id)}
			<a
				href={resolve('/cal/[calId]/[aulaId]', { calId, aulaId: id })}
				class="card bg-base-100 transition rounded-xl border border-base-300 flex flex-col items-center justify-center p-6 text-base-content no-underline hover:bg-primary/10"
				style="min-height: 110px;"
			>
				<span class="text-3xl mb-2" aria-hidden="true">⭐</span>
				<span class="font-semibold text-lg text-center line-clamp-1">{name}</span>
				<span class="text-xs text-center opacity-70 line-clamp-1">{buildingName}</span>
			</a>
		{/each}
	</div>
{/if}

<h2 class="text-2xl text-center font-bold mt-16 mb-4" id="calendars">Choose a calendar</h2>
<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
	{#each CAL_MAP.filter((it) => it.show ?? true).sort( (a, b) => a.name.localeCompare(b.name) ) as { id, name } (id)}
		<a
			href={resolve('/cal/[calId]', { calId: id })}
			class="card bg-base-100 transition rounded-xl border border-base-300 flex flex-col items-center justify-center p-6 text-base-content no-underline hover:bg-primary/10"
			style="min-height: 110px;"
		>
			<span class="text-3xl mb-2" aria-hidden="true">📅</span>
			<span class="font-semibold text-lg text-center">{name}</span>
		</a>
	{/each}
</div>
