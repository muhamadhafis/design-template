@props([
  'defaultSidebarOpen' => true,
  'navGroups' => [],
])

<div
  x-data="{
    sidebarOpen: false,
    sidebarCollapsed: {{ $defaultSidebarOpen ? 'false' : 'true' }},
    toggleSidebar() {
      if (window.innerWidth >= 1024) {
        this.sidebarCollapsed = !this.sidebarCollapsed;
      } else {
        this.sidebarOpen = !this.sidebarOpen;
      }
    }
  }"
  x-bind:data-sidebar-open="sidebarOpen ? 'true' : 'false'"
  x-bind:data-sidebar-collapsed="sidebarCollapsed ? 'true' : 'false'"
  x-on:keydown.escape.window="sidebarOpen = false"
  {{ $attributes->merge(['class' => 'ui-shell']) }}
>
  <div class="ui-shell-backdrop" x-on:click="sidebarOpen = false"></div>

  <aside class="ui-shell-sidebar" aria-label="Sidebar navigation">
    @isset($sidebar)
      {{ $sidebar }}
    @endisset
    @foreach($navGroups as $group)
      <div class="ui-sidebar-group">
        @if(!empty($group['label']))
          <div class="ui-sidebar-group-label">{{ $group['label'] }}</div>
        @endif
        <nav class="ui-sidebar-nav">
          @foreach(($group['items'] ?? []) as $item)
            @if(!empty($item['children']))
              <div x-data="{ open: {{ !empty($item['open']) ? 'true' : 'false' }} }">
                <button
                  type="button"
                  class="ui-sidebar-trigger"
                  x-bind:data-open="open ? 'true' : 'false'"
                  x-on:click="open = !open"
                >
                  <span class="ui-sidebar-trigger-main">
                    <span>{{ $item['label'] }}</span>
                  </span>
                  <svg class="ui-sidebar-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
                <div class="ui-sidebar-submenu" x-show="open">
                  @foreach($item['children'] as $child)
                    <a
                      href="{{ $child['href'] ?? '#' }}"
                      class="ui-sidebar-sublink"
                      @if(!empty($child['active'])) data-active="true" @endif
                    >
                      {{ $child['label'] }}
                    </a>
                  @endforeach
                </div>
              </div>
            @else
              <a
                href="{{ $item['href'] ?? '#' }}"
                class="ui-sidebar-link"
                @if(!empty($item['active'])) data-active="true" @endif
              >
                <span>{{ $item['label'] }}</span>
              </a>
            @endif
          @endforeach
        </nav>
      </div>
    @endforeach
    @isset($sidebarFooter)
      <div class="ui-sidebar-footer">
        {{ $sidebarFooter }}
      </div>
    @endisset
  </aside>

  <div class="ui-shell-main">
    <header class="ui-shell-topbar">
      <x-ui.button
        variant="outline"
        size="sm"
        :icon-only="true"
        class="ui-shell-menu-btn"
        aria-label="Toggle navigation"
        x-on:click="toggleSidebar()"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M3 12h18M3 6h18M3 18h18" />
        </svg>
      </x-ui.button>
      <div style="flex: 1;">
        @isset($topbar)
          {{ $topbar }}
        @endisset
      </div>
    </header>

    <main class="ui-shell-content">
      {{ $slot }}
    </main>
  </div>
</div>
