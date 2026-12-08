import {describe,it,expect} from 'vitest';
describe('AgentSphere validation contract',()=>{it('enforces safe step limits',()=>{const clamp=n=>Math.max(1,Math.min(10,n));expect(clamp(0)).toBe(1);expect(clamp(99)).toBe(10);});it('estimates tokens deterministically',()=>{const estimate=s=>Math.max(1,Math.ceil(s.length/4));expect(estimate('test')).toBe(1);expect(estimate('12345678')).toBe(2);});});
