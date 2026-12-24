<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * Pendi's baseline energy curve, as a toy: the two-process model of sleep (Daan, Beersma and Borbély,
	 * 1984) with a 12-hour wave added. Same formula and constants as the baseline in Pendi's engine, for a
	 * 30-year-old with no other inputs; Pendi then layers sleep data, caffeine, naps and the day's blocks on top.
	 */
	const TAU_R = 18.2; // hours: how fast sleep pressure builds while awake
	const TAU_D = 4.2; // hours: how fast it clears while asleep
	const PHI_C = 1020; // the 24-hour wave peaks around 17:00
	const PHI_H = 480; // the 12-hour wave peaks around 08:00 and 20:00, and dips around 14:00
	const W_C = 0.5;
	const W_H = 0.35;
	const REF_MIDSLEEP = 180; // 03:00: neither lark nor owl
	const CHRONO_MAX = 210; // minutes of shift taken whole; past that only a quarter counts
	const LAMBDA = 0.25;
	const OMEGA = (2 * Math.PI) / 1440;
	const STEP = 15;

	let wake = $state(420); // 07:00
	let bed = $state(1380); // 23:00, up to 26:00 (02:00 the next day)
	let harmonic = $state(true);

	const clock = (m: number) =>
		`${String(Math.floor((m % 1440) / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

	const day = $derived.by(() => {
		const sleep = bed <= wake ? bed + 1440 : bed;
		const hWake = (sleep - wake) / 60;
		const a = Math.exp(-hWake / TAU_R);
		const b = Math.exp(-(24 - hWake) / TAU_D);
		const morning = (b * (1 - a)) / (1 - a * b); // sleep pressure left over on waking
		const mid = (sleep + (1440 - (sleep - wake)) / 2) % 1440;
		let shift = ((((mid - REF_MIDSLEEP + 720) % 1440) + 1440) % 1440) - 720;
		const excess = Math.abs(shift) - CHRONO_MAX;
		if (excess > 0) shift = Math.sign(shift) * (CHRONO_MAX + LAMBDA * excess);

		const raw: (number | null)[] = [];
		for (let t = 0; t < 1440; t += STEP) {
			const tt = t < wake ? t + 1440 : t;
			if (tt < wake || tt >= sleep) {
				raw.push(null);
				continue;
			}
			const pressure = 1 - (1 - morning) * Math.exp(-(tt - wake) / 60 / TAU_R);
			const c = Math.cos(OMEGA * (t - (PHI_C + shift)));
			const h = Math.cos(2 * OMEGA * (t - (PHI_H + shift)));
			raw.push(W_C * c + (harmonic ? W_H : 0) * h - pressure);
		}
		const awake = raw.filter((v): v is number => v !== null);
		const lo = Math.min(...awake);
		const span = Math.max(...awake) - lo || 1;
		const points = raw.map((v) => (v === null ? null : (v - lo) / span));

		// the slump: the lowest valley with a hill on both sides
		let dip: number | null = null;
		let peak = 0;
		points.forEach((p, i) => {
			if (p === null) return;
			if (p > (points[peak] ?? -1)) peak = i;
			const before = points[i - 1];
			const after = points[i + 1];
			if (before == null || after == null) return;
			if (p < before && p <= after && (dip === null || p < (points[dip] ?? 2))) dip = i;
		});
		return { points, shift, peak, dip: dip as number | null };
	});

	const W = 480;
	const H = 170;
	const x = (i: number) => (i * STEP * W) / 1440;
	const y = (p: number) => 148 - p * 120;

	/** one path per stretch of being awake (a late bedtime wraps past midnight) */
	const runs = $derived.by(() => {
		const out: string[] = [];
		let run: string[] = [];
		day.points.forEach((p, i) => {
			if (p === null) {
				if (run.length) out.push(run.join(' '));
				run = [];
			} else run.push(`${run.length ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p).toFixed(1)}`);
		});
		if (run.length) out.push(run.join(' '));
		return out;
	});
	const kind = $derived(day.shift < -45 ? 'a lark' : day.shift > 45 ? 'an owl' : 'in between');
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<svg
		viewBox="0 0 {W} {H}"
		class="w-full"
		role="img"
		aria-label="Energy across the day for someone waking at {clock(wake)} and sleeping at {clock(
			bed
		)}: highest at {clock(day.peak * STEP)}{day.dip === null
			? ', with no afternoon dip'
			: `, with a dip at ${clock(day.dip * STEP)}`}"
	>
		{#each [0, 6, 12, 18, 24] as hour (hour)}
			<line x1={(hour * W) / 24} x2={(hour * W) / 24} y1="16" y2="150" class="grid" />
			<text
				x={(hour * W) / 24}
				y="165"
				text-anchor={hour === 0 ? 'start' : hour === 24 ? 'end' : 'middle'}
				class="tick">{String(hour % 24).padStart(2, '0')}:00</text
			>
		{/each}
		<line x1="0" x2={W} y1="150" y2="150" class="grid" />
		{#each runs as d, i (i)}
			<path {d} class="curve" />
		{/each}
		{#if day.dip !== null}
			{@const p = day.points[day.dip] ?? 0}
			<circle cx={x(day.dip)} cy={y(p)} r="4" class="dip" />
			<text x={x(day.dip)} y={y(p) + 16} text-anchor="middle" class="label"
				>slump {clock(day.dip * STEP)}</text
			>
		{/if}
		<circle cx={x(day.peak)} cy={y(1)} r="4" class="peak" />
		<text
			x={Math.min(Math.max(x(day.peak), 40), W - 40)}
			y={y(1) - 8}
			text-anchor="middle"
			class="label">best {clock(day.peak * STEP)}</text
		>
	</svg>

	<div class="mt-2 grid gap-x-4 gap-y-1 sm:grid-cols-2">
		<label class="flex flex-col gap-1 text-xs">
			<span class="text-muted-foreground">Wake up at <b class="text-foreground">{clock(wake)}</b></span>
			<input type="range" min="240" max="660" step="15" class="h-10 w-full" bind:value={wake} />
		</label>
		<label class="flex flex-col gap-1 text-xs">
			<span class="text-muted-foreground">Go to bed at <b class="text-foreground">{clock(bed)}</b></span>
			<input type="range" min="1200" max="1560" step="15" class="h-10 w-full" bind:value={bed} />
		</label>
	</div>
	<div class="flex flex-wrap items-center gap-x-4 text-sm">
		<label class="flex min-h-10 items-center gap-2">
			<input type="checkbox" bind:checked={harmonic} /> The 12-hour wave
		</label>
		<span class="text-muted-foreground">You are {kind}.</span>
	</div>
	<figcaption class="text-muted-foreground mt-1 text-xs">
		Pendi's baseline curve, with its real constants. The app adds your sleep, caffeine, naps and the
		day's plans on top. An estimate from population research, not medical advice.
	</figcaption>
</figure>

<style>
	.grid {
		stroke: currentColor;
		stroke-opacity: 0.14;
		stroke-width: 1;
	}
	.tick,
	.label {
		fill: currentColor;
		font-size: 10px;
	}
	.tick {
		opacity: 0.6;
	}
	.label {
		font-weight: 700;
	}
	.curve {
		fill: none;
		stroke: var(--primary);
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.peak {
		fill: var(--primary);
	}
	.dip {
		fill: var(--card);
		stroke: var(--primary);
		stroke-width: 2.5;
	}
</style>
