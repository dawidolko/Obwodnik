<!--
  Small line icons drawn for the bench controls and the four grades of a
  finding. Each grade has its own shape, so the colour is only an extra.
-->
<script lang="ts">
  const PATHS: Record<string, string> = {
    undo: 'M8 5L3.5 9.5 8 14M4 9.5h8.5a4.5 4.5 0 0 1 0 9H9',
    redo: 'M14 5l4.5 4.5L14 14M18 9.5H9.5a4.5 4.5 0 0 0 0 9H13',
    plus: 'M11 4.5v13M4.5 11h13',
    minus: 'M4.5 11h13',
    fit: 'M4 8V4h4M14 4h4v4M18 14v4h-4M8 18H4v-4',
    danger: 'M11 2.5L20 18.5H2zM11 8.5v5M11 15.7v.3',
    warning: 'M7 2.5h8l5 5v7l-5 5H7l-5-5v-7zM11 6.5v6M11 15.200v.3',
    info: 'M11 2.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17M11 10v5M11 6.7v.3',
    ok: 'M4 11.5l4.5 4.5L18 6.5',
    empty: 'M4.5 4.5h13v13h-13z',
    toggle: 'M11 3v7M6.3 5.8a7 7 0 1 0 9.4 0',
    book: 'M4 3.5h11a3 3 0 0 1 3 3v12H7a3 3 0 0 1-3-3zM7.5 8h7M7.5 11.5h5',
    bin: 'M4 6h14M8.5 6V3.5h5V6M6 6l1 12.5h8L16 6M9.5 9.5v5.5M12.5 9.5v5.5',
    close: 'M5 5l12 12M17 5L5 17',
    turn: 'M17 12.5a6.5 6.5 0 1 1-1.9-5.8L17.5 9M17.5 4v5h-5',
    mirror: 'M11 3v2M11 8.3v2M11 13.6v2M11 18.5v.5M7.5 6v11H2.5zM14.5 6v11h5z',
    several: 'M3.5 7V3.5H7M11 3.5h2M17 3.5h1.5V7M3.5 11v2M3.5 17v1.5H7M10 10l9 3.3-4 1.7-1.7 4z',
    left: 'M18 11H4.5M10 5.5L4.5 11l5.5 5.5',
    right: 'M4 11h13.5M12 5.5l5.5 5.5-5.5 5.5',
    up: 'M11 18V4.5M5.5 10L11 4.5l5.5 5.5',
    down: 'M11 4v13.5M5.5 12l5.5 5.5 5.5-5.5',
  };
  let { name }: { name: string } = $props();
</script>

<svg viewBox="0 0 22 22" width="20" height="20" aria-hidden="true" class="icon">
  <path d={PATHS[name]} />
</svg>

<style>
  .icon {
    flex: none;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
</style>
