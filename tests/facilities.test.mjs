import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("../lib/facilities.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText;
const { mergeMapFacilities, getVisibleFacilities, facilityCategoryLabel } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

const delivery = (changes = {}) => ({ id: 1, hospital_name: "기관", hospital_address: "주소 A", hospital_type: "의원",
 hospital_latitude: 37.5, hospital_longitude: 127, hospital_phone: "", hospital_night_service: false,
 from_delivery_list: true, from_obgyn_list: true, ...changes });
const nestep = (changes = {}) => ({ ...delivery(), hospital_night_service: null, from_delivery_list: false, ...changes });

test("통합 ID가 같으면 주소 표시 차이와 관계없이 핀 하나로 병합", () => {
 const rows=mergeMapFacilities([delivery()], [nestep({hospital_address:"주소, A"})]);
 assert.equal(rows.length,1); assert.equal(rows[0].key,"hospital:1");
 assert.equal(rows[0].hasNestepDoctor,true); assert.equal(rows[0].isDeliveryHospital,true);
 assert.equal(facilityCategoryLabel(rows[0]),"분만 가능 · NESTEP");
});
test("이름 주소가 같아도 ID가 다르면 자동 병합하지 않음", () => {
 const rows=mergeMapFacilities([delivery()], [nestep({id:2})]);
 assert.equal(rows.length,2);assert.equal(rows[1].key,"hospital:2");
 assert.equal(rows[1].hospital.hospital_night_service,null);
 assert.equal(rows[1].isDeliveryHospital,false);
});
test("NESTEP 응답이 먼저 제공되어도 분만 목록 출처 정보를 유지", () => {
 const rows=mergeMapFacilities([], [nestep({from_delivery_list:true,hospital_night_service:true})]);
 assert.equal(rows[0].isDeliveryHospital,true); assert.equal(rows[0].hospital.hospital_night_service,true);
});
test("지도 밖 선택은 전체 목록에서 유지", () => {
 const rows=mergeMapFacilities([delivery()], [nestep({id:2,hospital_latitude:37.6})]);
 assert.equal(getVisibleFacilities(rows,{south:37.49,north:37.505,west:126.99,east:127.005}).length,1);
 assert.equal(rows.length,2);assert.equal(rows.find(r=>r.key==="hospital:2").hasNestepDoctor,true);
});
