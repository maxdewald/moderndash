<script lang='ts'>
    import type { VM } from '@stackblitz/sdk'

    import stackblitz from '@stackblitz/sdk'
    import { onMount } from 'svelte'

    const { code }: { code: string } = $props()

    let embedElement: HTMLElement | undefined = $state()
    let stackblitzProject: VM | undefined = $state()

    const vscodeSettings = {
        'editor.fontSize': 13,
        'editor.lineNumbers': 'off',
        'editor.parameterHints.enabled': true,
        'editor.inlayHints.enabled': 'on',
        'typescript.inlayHints.parameterNames.enabled': 'all',
        'editor.parameterHints': { enabled: true, cycle: true },
        'editor.folding': false,
        'editor.lineDecorationsWidth': 20,
    }

    onMount(createEmbed)

    async function createEmbed() {
        if (!embedElement || stackblitzProject)
            return
        stackblitzProject = await stackblitz.embedProject(
            embedElement,
            {
                title: 'Node Starter',
                description: 'A basic Node.js project',
                template: 'typescript',
                dependencies: {
                    moderndash: 'latest',
                },
                files: {
                    'index.html': '',
                    'index.ts': code,
                    '.vscode/settings.json': JSON.stringify(vscodeSettings),
                },
                settings: {
                    compile: {
                        clearConsole: true,
                    },
                },
            },
            {
                view: 'default',
                hideNavigation: true,
                hideExplorer: true,
                showSidebar: false,
                openFile: 'index.ts',
                devToolsHeight: 100,
                height: 500,
            },
        )
    }

    $effect(() => {
        void updateCode(code)
    })

    async function updateCode(code: string) {
        if (!stackblitzProject)
            return

        await stackblitzProject.applyFsDiff({
            create: { 'index.ts': code },
            destroy: [],
        })

        await stackblitzProject.editor.openFile('index.ts')
    }
</script>

<div class='bg-gray-900 rounded-md overflow-hidden shadow-xl'>
    <div bind:this={embedElement}></div>
</div>
