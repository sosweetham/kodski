<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import Contact from '$lib/components/Contact.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
</script>

<Seo
	title="Contact"
	description="How to reach me: mail, GitHub, LinkedIn, X and Discord. Tell me what you are building."
	data={{ '@type': 'ContactPage', name: 'Contact' }}
/>

<PageHeader title="Contact" />

<Contact class="mb-2" />
