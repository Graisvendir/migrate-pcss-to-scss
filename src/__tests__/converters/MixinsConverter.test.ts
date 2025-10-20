import { describe, expect, it } from 'vitest';
import { MixinsConverter } from '../../converters/MixinsConverter';

describe('MixinsConverter', () => {
  const conv = new MixinsConverter();

  it('converts @mixin without params to @include name()', () => {
    const input = '@mixin button;';
    const out = conv.convert(input);
    expect(out).toContain('@include button()');
  });

  it('converts @mixin with params to @include name(params)', () => {
    const input = '@mixin button $a, $b;';
    const out = conv.convert(input);
    expect(out).toContain('@include button($a, $b)');
  });

  it('converts @define-mixin without params to @mixin name()', () => {
    const input = '@define-mixin define_button';
    const out = conv.convert(input);
    expect(out).toContain('@mixin define_button()');
  });

  it('converts @define-mixin with default values and equal signs', () => {
    const input = '@define-mixin def $a = 1, $b = 2 {';
    const out = conv.convert(input);
    expect(out).toContain('@mixin def($a: 1, $b: 2) {');
  });

  it('replaces @mixin-content with @content', () => {
    const input = '.x { @mixin-content }';
    const out = conv.convert(input);
    expect(out).toContain('@content');
  });
});
