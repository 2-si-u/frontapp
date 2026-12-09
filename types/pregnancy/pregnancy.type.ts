// 백엔드 app/schema/fetus_schema.py, pregnancy_schema.py 와 맞춘 타입입니다.
export type FetusGender = "MALE" | "FEMALE" | "UNKNOWN";

export interface FetusCreateRequestDTO {
    fetus_name: string;
    fetus_gender: FetusGender;
}

export interface PregnancyRegistrationBaselineDTO {
    height_cm?: number;
    prepregnancy_weight_kg?: number;
}

export interface PregnancyCreateRequestDTO {
    baseline?: PregnancyRegistrationBaselineDTO;
    pregnancy_previous_birth: number;
    pregnancy_gestational_weeks: number | null;
    pregnancy_gestational_days: number | null;
    pregnancy_gestational_reference: string;
    pregnancy_due_date: string | null;
    pregnancy_premature_birth: number;
    pregnancy_miscarriage: number;
    fetuses: FetusCreateRequestDTO[];
}

// 수정 요청: 이미 등록된 태아는 id를 함께 보내고, 새로 추가한 태아는 id 없이 보냅니다.
// end_requested가 true면 해당 태아에 대한 임신 종료 신청(검토중)이 생성됩니다. 등록된 태아만 가능합니다.
export interface FetusUpdateRequestDTO extends FetusCreateRequestDTO {
    id?: number;
    end_requested?: boolean;
}

// 백엔드 PregnancyUpdateDTO와 맞춘 타입입니다. 임신 상태(pregnancy_status)는 보내지 않습니다.
export interface PregnancyUpdateRequestDTO extends Omit<PregnancyCreateRequestDTO, "fetuses" | "baseline"> {
    fetuses: FetusUpdateRequestDTO[];
}

// 임신 종료 신청 상태: 수락 / 반려 / 검토중 / 의료진 요청 취소
export type PregEndRequestStatus = "ACCEPT" | "REJECT" | "CONSIDERING" | "CANCELLED";

export interface PregnancyEndRequestVO {
    id: number;
    // 종료 종류와 종료일은 의사가 확정할 때 채워집니다.
    preg_end_request_outcome: "PREMATUREBIRTH" | "ABORTION" | "FULLTERM" | null;
    preg_end_request_ended_on: string | null;
    preg_end_request_status: PregEndRequestStatus;
    preg_end_request_confirmed_at: string | null;
    fetus_id: number;
    doctor_id: number | null;
}

export interface FetusVO {
    id: number;
    fetus_name: string;
    fetus_gender: FetusGender;
    pregnancy_id: number;
}

export interface PregnancyVO {
    id: number;
    pregnancy_previous_birth: number;
    pregnancy_gestational_weeks: number | null;
    pregnancy_gestational_days: number | null;
    pregnancy_created_at: string;
    // 임신 주수(일수)가 바뀐 경우에만 기록됩니다. 한 번도 수정하지 않았다면 null입니다.
    pregnancy_weeks_updated_at: string | null;
    pregnancy_gestational_reference: string;
    pregnancy_due_date: string | null;
    pregnancy_status: string;
    pregnancy_ended_on: string | null;
    pregnancy_premature_birth: number;
    pregnancy_miscarriage: number;
    user_id: number;
}

export interface PregnancyCreateResponseDTO {
    pregnancy: PregnancyVO;
    fetuses: FetusVO[];
}

export interface PregnancyUpdateResponseDTO extends PregnancyCreateResponseDTO {
    // 이번 수정으로 생성된 임신 종료 신청
    end_requests: PregnancyEndRequestVO[];
}
