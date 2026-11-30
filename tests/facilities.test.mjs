import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("../lib/facilities.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText;
const { mergeMapFacilities, getVisibleFacilities, facilityCategoryLabel } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

const delivery = (changes = {}) => ({ id: 1, hospital_name: "기관", hospital_address: "주소 A", hospital_type: "의원",
    hospital_latitude: 37.5, hospital_longitude: 127, hospital_phone: "", hospital_night_service: false, ...changes });
const nestep = (changes = {}) => ({ id: 1, hospital_name: "새 기관", hospital_address: "주소 B", hospital_type: "의원",
    hospital_latitude: 37.51, hospital_longitude: 127.01, hospital_phone: null, ...changes });

test("같은 숫자 ID라도 서로 다른 테이블 기관은 별도 핀으로 유지", () => {
    const rows = mergeMapFacilities([delivery()], [nestep()]);
    assert.deepEqual(rows.map(r => r.key), ["hospital:1", "directory:1"]);
    assert.equal(rows[1].hospital.hospital_night_service, null);
    assert.equal(rows[1].isDeliveryHospital, false);
    assert.equal(rows[1].hasNestepDoctor, true);
});

test("이름과 주소가 유일하게 일치하면 기존 핀 키·좌표를 유지하며 두 표시를 합침", () => {
    const rows = mergeMapFacilities([delivery()], [nestep({ hospital_name: "기 관", hospital_address: "주소  A" })]);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].key, "hospital:1");
    assert.equal(rows[0].latitude, 37.5);
    assert.equal(rows[0].hasNestepDoctor, true);
    assert.equal(rows[0].isDeliveryHospital, true);
    assert.equal(facilityCategoryLabel(rows[0]), "분만 가능 · NESTEP");
});

test("동명 기관이라도 주소가 다르면 합치지 않음", () => {
    const rows = mergeMapFacilities([delivery()], [nestep({ hospital_name: "기관" })]);
    assert.equal(rows.length, 2);
    assert.equal(rows[0].hasNestepDoctor, false);
});

test("후보가 여러 개면 어느 기존 기관에도 소속 표시를 추정하지 않음", () => {
    const rows = mergeMapFacilities([delivery(), delivery({ id: 2 })], [nestep({ hospital_name: "기관", hospital_address: "주소 A" })]);
    assert.equal(rows.length, 3);
    assert.equal(rows.filter(r => r.hasNestepDoctor).length, 1);
    assert.equal(rows[2].key, "directory:1");
});

test("지도 밖 핀만 제외하고 전체 선택 목록은 보존", () => {
    const rows = mergeMapFacilities([delivery()], [nestep()]);
    const visible = getVisibleFacilities(rows, { south: 37.49, north: 37.505, west: 126.99, east: 127.005 });
    assert.equal(visible.length, 1);
    assert.equal(rows.length, 2);
    assert.equal(rows.find(r => r.key === "directory:1").hasNestepDoctor, true);
});
