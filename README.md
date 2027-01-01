# Transition 87S HE · 1.1.6 RC12 시험판

대상은 USB 534B:875C인 Transition 87S입니다. 순정 1.1.6 기반 비공식 시험판입니다. 실물에서 설치, 부팅, 입력 및 복구를 검증하지 않았습니다. 설정을 백업하고 다른 설정 탭을 닫은 후 진행하세요. 전송과 재부팅 중에는 USB를 분리하지 마세요.

- 자동 보정을 시작할 때 이미 눌린 키의 기준점이 낮아져 얕은 입력이 누락되는 경로를 수정했습니다.
- 보정이 끝나면 활성 키의 눌림을 다시 판정합니다. 기존 AP 및 RT 판정은 유지했습니다.
- RC11 → RC12 가상 전송과 S·D 반복 입력을 확인했습니다. 모든 물리적 입력 누락의 해결을 보장하지 않습니다.

[웹 드라이버](https://tmopcode.github.io/he-lab/) · [수동 업데이트](https://tmopcode.github.io/he-lab/update87.html)

UF2 · 265216 bytes · SHA-256
`adf0c02cc3eac14e0cac475c649428c653b4160785ff9c125be4e51fb0224ccc`
