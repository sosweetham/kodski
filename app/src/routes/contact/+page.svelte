<script lang="ts">
	import Contact from '$lib/components/Contact.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
</script>

<svelte:head>
	<title>Contact | Kodski</title>
	<meta
		name="description"
		content="How to reach me: mail, GitHub, LinkedIn, X and Discord. Tell me what you are building."
	/>
</svelte:head>

<PageHeader title="Contact" />

<Contact class="mb-2" />
