// Spring MVC 백엔드와 완전 호환되는 배틀 서비스
class BattleService {
  constructor() {
    // Spring MVC context path 포함 (/testgame)
    this.baseURL = 'http://localhost:8090/testgame';
  }

  // 연결 테스트 - /api/test
  async testConnection() {
    try {
      console.log('🔧 백엔드 연결 테스트 시작...');
      const response = await fetch(`${this.baseURL}/api/test`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        mode: 'cors'
      });

      console.log(`📡 연결 테스트 응답 상태: ${response.status}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.text();
      console.log('✅ 백엔드 연결 성공:', data);
      return data;
    } catch (error) {
      console.error('❌ 백엔드 연결 실패:', error);
      throw error;
    }
  }

  // 전투 시작 - /battle/start
  async startBattle(playerID) {
    try {
      console.log(`⚔️ 전투 시작 요청: PlayerID=${playerID}`);
      const response = await fetch(`${this.baseURL}/battle/start?PlayerID=${playerID}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        mode: 'cors'
      });

      console.log(`📡 전투 시작 응답 상태: ${response.status}`);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ 전투 시작 성공:', data);
      
      // 백엔드 응답 구조에 맞게 파싱
      return {
        stage: data.stage,
        message: data.message,
        initResult: data.initResult,
        battleStatus: data.battleStatus,
        needsPlayerInput: data.needsPlayerInput,
        currentUnit: data.currentUnit,
        playerHp: data.playerHp,
        aliveMonsters: data.aliveMonsters
      };
    } catch (error) {
      console.error('❌ 전투 시작 실패:', error);
      throw error;
    }
  }

  // 전투 실행 - /battle/battle
  async executeBattle(playerID, skillID, targetIndex = null) {
    try {
      let url = `${this.baseURL}/battle/battle?PlayerID=${playerID}&SkillID=${skillID}`;
      if (targetIndex !== null) {
        url += `&targetIndex=${targetIndex}`;
      }

      console.log(`⚔️ 전투 실행 요청: ${url}`);
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        mode: 'cors'
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ 전투 실행 응답:', data);
      
      // 백엔드 응답 구조 파싱
      return {
        stage: data.stage,
        battleResult: data.battleResult,
        updateStatus: data.updateStatus,
        battleEnded: data.battleEnded,
        needsPlayerInput: data.needsPlayerInput,
        nextAction: data.nextAction
      };
    } catch (error) {
      console.error('❌ 전투 실행 실패:', error);
      throw error;
    }
  }

  // 전투 종료 - /battle/end
  async endBattle(playerID) {
    try {
      console.log(`🏁 전투 종료 요청: PlayerID=${playerID}`);
      const response = await fetch(`${this.baseURL}/battle/end?PlayerID=${playerID}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        mode: 'cors'
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ 전투 종료 응답:', data);
      return data;
    } catch (error) {
      console.error('❌ 전투 종료 실패:', error);
      throw error;
    }
  }

  // 전투 상태 조회 - /battle/status
  async getBattleStatus(playerID) {
    try {
      console.log(`📊 전투 상태 조회: PlayerID=${playerID}`);
      const response = await fetch(`${this.baseURL}/battle/status?PlayerID=${playerID}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        mode: 'cors'
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ 전투 상태 조회 성공:', data);
      
      // 백엔드 응답 구조에 맞게 파싱
      return {
        isFinished: data.isFinished,
        currentTurn: data.currentTurn,
        needsPlayerInput: data.needsPlayerInput,
        currentUnit: data.currentUnit,
        unitType: data.unitType,
        playerHp: data.playerHp,
        playerMaxHp: data.playerMaxHp,
        aliveMonsters: data.aliveMonsters || []
      };
    } catch (error) {
      console.error('❌ 전투 상태 조회 실패:', error);
      throw error;
    }
  }

  // 스킬 정보 조회 (향후 확장용)
  async getSkillInfo(skillID) {
    try {
      const response = await fetch(`${this.baseURL}/skill/info?SkillID=${skillID}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        mode: 'cors'
      });

      if (!response.ok) {
        throw new Error(`Skill info error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('스킬 정보 조회 실패:', error);
      return null;
    }
  }

  // 상세 진단 정보 (개발용)
  async getDiagnosticInfo() {
    const info = {
      baseURL: this.baseURL,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      tests: []
    };

    // 기본 서버 연결 테스트
    try {
      const response = await fetch(`${this.baseURL}/`, {
        method: 'GET',
        mode: 'cors'
      });
      
      info.tests.push({
        name: '기본 서버 연결 (/)',
        success: response.ok,
        status: response.status,
        statusText: response.statusText
      });
    } catch (error) {
      info.tests.push({
        name: '기본 서버 연결 (/)',
        success: false,
        error: error.message
      });
    }

    // API 엔드포인트 테스트
    const endpoints = [
      '/api/test',
      '/battle/status?PlayerID=TEST_PLAYER'
    ];

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(`${this.baseURL}${endpoint}`, {
          method: 'GET',
          mode: 'cors'
        });
        
        info.tests.push({
          name: `엔드포인트 ${endpoint}`,
          success: response.ok,
          status: response.status,
          statusText: response.statusText
        });
      } catch (error) {
        info.tests.push({
          name: `엔드포인트 ${endpoint}`,
          success: false,
          error: error.message
        });
      }
    }

    return info;
  }

  // 백엔드 스킬 ID 매핑 (실제 DB의 SkillID와 매칭)
  getBackendSkillMapping() {
    return {
      'SKILL_001': 'SKILL_001', // 화염구
      'SKILL_002': 'SKILL_002', // 물의 구슬  
      'SKILL_003': 'SKILL_003', // 자연의 구슬
      'SKILL_004': 'SKILL_004'  // 무속성 구슬
    };
  }

  // 백엔드 응답 데이터 정규화
  normalizeResponseData(data) {
    // 백엔드에서 오는 다양한 응답 형식을 통일
    if (data.battleLog && Array.isArray(data.battleLog)) {
      data.battleLog = data.battleLog.map(log => ({
        actorName: log.actorName || 'Unknown',
        actionType: log.actionType || 'action',
        detail: log.detail || '',
        turnNumber: log.turnNumber || 0
      }));
    }
    
    return data;
  }
}

export default new BattleService();