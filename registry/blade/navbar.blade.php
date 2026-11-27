@props([
  'links' => [],
  'bordered' => true,
])

<nav {{ $attributes->merge(['class' => 'ui-navbar']) }} @if($bordered) data-bordered="true" @endif aria-label="Main navigation">
  <div class="ui-navbar-brand">
    @isset($brand)
      {{ $brand }}
    @endisset
  </div>

  @if(count($links) > 0)
    <div class="ui-navbar-links">
      @foreach($links as $link)
        <a
          href="{{ $link['href'] ?? '#' }}"
          class="ui-navbar-link"
          @if(!empty($link['active'])) data-active="true" @endif
        >
          {{ $link['label'] }}
        </a>
      @endforeach
    </div>
  @endif

  @isset($actions)
    <div class="ui-navbar-actions">
      {{ $actions }}
    </div>
  @endisset
</nav>
