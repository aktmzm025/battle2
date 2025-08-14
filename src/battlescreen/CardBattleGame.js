import React, { useState, useMemo, useCallback, useEffect } from 'react';
import ImageManager from '../utils/imageManager';
import BattleService from '../services/battleService';
import './CardBattleGame.css';

const CardBattleGame = ({ selectedCharacter, onBattleWin, onBattleLose, playerInventory }) => {
  const [selectedCard, setSelectedCard] = useState(null);
  const [animatingCard, setAnimatingCard] = useState(null);
  const [showSkillEffect, setShowSkillEffect] = useState(false);
  const [showAttackEffect, setShowAttackEffect] = useState(false);

  // 백엔드 완전 연동 상태
  const [battleData, setBattleData] = useState(null);
  const [playerHp, setPlayerHp] = useState(100);
  const [playerMaxHp, setPlayerMaxHp] = useState(100);
  const [playerEnergy, setPlayerEnergy] = useState(4);
  const [maxEnergy] = useState(4);
  const [battleLog, setBattleLog] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [connectionTest, setConnectionTest] = useState(false);
  const [gameState, setGameState] = useState('starting');
  const [currentUnit, setCurrentUnit] = useState(null);
  const [needsPlayerInput, setNeedsPlayerInput] = useState(false);
  const [aliveMonsters, setAliveMonsters] = useState([]);
  const [currentTurn, setCurrentTurn] = useState(1);
  
  // 몬스터 상태 정보 (백엔드에서 받아올 예정)
  const [monsterInfo, setMonsterInfo] = useState({
    name: '적',
    hp: 0,
    maxHp: 0
  });

  // 플레이어 ID
  const playerID = selectedCharacter?.playerID || 'TEST_PLAYER';

  useEffect(() => {
    // 배틀 스크린 이미지 프리로드
    ImageManager.preloadBattleImages().catch(console.error);

    // 연결 테스트 및 전투 시작
    initializeBattleSystem();
  }, []);

  // 백엔드 연결 테스트 및 전투 초기화
  const initializeBattleSystem = async () => {
    try {
      setIsLoading(true);
      console.log('🔧 전투 시스템 초기화 시작...');

      // 1. 백엔드 연결 테스트
      const connectionResult = await BattleService.testConnection();
      console.log('✅ 백엔드 연결 성공:', connectionResult);
      setConnectionTest(true);

      // 2. 전투 시작
      console.log('⚔️ 전투 시작 요청:', playerID);
      const battleStartData = await BattleService.startBattle(playerID);
      
      if (battleStartData && !battleStartData.error) {
        // 백엔드 응답 데이터로 상태 업데이트
        updateGameStateFromBackend(battleStartData);
        setGameState('ongoing');
        
        console.log('✅ 전투 초기화 완료:', {
          playerHp: battleStartData.playerHp,
          currentUnit: battleStartData.currentUnit,
          needsPlayerInput: battleStartData.needsPlayerInput,
          aliveMonsters: battleStartData.aliveMonsters
        });
      } else {
        throw new Error(battleStartData.error || '전투 시작 실패');
      }

    } catch (error) {
      console.error('❌ 전투 시스템 초기화 실패:', error);
      setGameState('error');
      setConnectionTest(false);
      
      setBattleLog([{
        actorName: 'System',
        actionType: 'error',
        detail: '전투 시스템 초기화에 실패했습니다: ' + error.message,
        turnNumber: 0
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // 백엔드 응답으로 게임 상태 업데이트
  const updateGameStateFromBackend = (data) => {
    // battleStatus 또는 updateStatus에서 데이터 추출
    const status = data.battleStatus || data.updateStatus || data;
    
    setPlayerHp(status.playerHp || playerHp);
    setPlayerMaxHp(status.playerMaxHp || playerMaxHp || 100);
    setCurrentUnit(status.currentUnit || null);
    setNeedsPlayerInput(status.needsPlayerInput || false);
    setAliveMonsters(status.aliveMonsters || []);
    setCurrentTurn(status.currentTurn || currentTurn);
    
    // 몬스터 정보 업데이트 (첫 번째 살아있는 몬스터 기준)
    if (status.aliveMonsters && status.aliveMonsters.length > 0) {
      setMonsterInfo({
        name: status.aliveMonsters[0],
        hp: 25, // 임시값 (백엔드에서 실제 HP 정보를 받아와야 함)
        maxHp: 30 // 임시값
      });
    }
    
    // 전투 로그 업데이트
    if (data.initResult && data.initResult.battleLog) {
      setBattleLog(prev => [...prev, ...data.initResult.battleLog]);
    }
    if (data.battleResult && data.battleResult.battleLog) {
      setBattleLog(prev => [...prev, ...data.battleResult.battleLog]);
    }
  };

  // 백엔드 스킬 ID에 맞는 카드 데이터
  const cards = useMemo(() => [
    {
      id: 'SKILL_001',
      name: '화염구',
      cost: 1,
      type: '공격',
      element: 'fire',
      skillIcon: '🔥',
      description: '화염 피해',
      skillImage: '🔥'
    },
    {
      id: 'SKILL_002', 
      name: '물의 구슬',
      cost: 1,
      type: '공격',
      element: 'water',
      skillIcon: '💧',
      description: '물 피해',
      skillImage: '💧'
    },
    {
      id: 'SKILL_003',
      name: '자연의 구슬',
      cost: 1,
      type: '공격',
      element: 'nature',
      skillIcon: '🌿',
      description: '자연 피해',
      skillImage: '🌿'
    },
    {
      id: 'SKILL_004',
      name: '무속성 구슬',
      cost: 1,
      type: '공격',
      element: 'none',
      skillIcon: '⚫',
      description: '중립 피해',
      skillImage: '⚫'
    }
  ], []);

  // 카드 클릭 처리 - 백엔드 완전 연동
  const handleCardClick = useCallback(async (card) => {
    if (animatingCard || playerEnergy < card.cost || isLoading || !needsPlayerInput) return;

    console.log('🎯 카드 사용:', card.name, card.id);

    setSelectedCard(card);
    setAnimatingCard(card.id);
    setShowSkillEffect(true);
    setPlayerEnergy(prev => prev - card.cost);
    setIsLoading(true);

    try {
      // 백엔드에 스킬 사용 요청
      const battleResult = await BattleService.executeBattle(playerID, card.id, 0);
      console.log('⚔️ 전투 결과:', battleResult);

      if (battleResult && !battleResult.error) {
        // 애니메이션 효과
        setTimeout(() => {
          setShowAttackEffect(true);
        }, 1000);

        // 백엔드 응답으로 상태 업데이트
        updateGameStateFromBackend(battleResult);

        // 전투 종료 체크
        if (battleResult.battleEnded) {
          if (battleResult.updateStatus.playerHp <= 0) {
            setGameState('defeat');
            setTimeout(() => onBattleLose && onBattleLose(), 2000);
          } else if (battleResult.updateStatus.aliveMonsters.length === 0) {
            setGameState('victory');  
            // 승리 시 계속 전투하도록 수정
            setTimeout(() => {
              console.log('🏆 전투 승리! 새로운 전투 시작...');
              restartBattle();
            }, 2000);
          }
        }

        console.log('✅ 스킬 사용 성공:', {
          stage: battleResult.stage,
          needsPlayerInput: battleResult.needsPlayerInput,
          battleEnded: battleResult.battleEnded
        });

      } else {
        throw new Error(battleResult.error || '스킬 사용 실패');
      }

    } catch (error) {
      console.error('❌ 스킬 사용 실패:', error);
      
      setBattleLog(prev => [...prev, {
        actorName: 'System',
        actionType: 'error',
        detail: '스킬 사용 중 오류가 발생했습니다: ' + error.message,
        turnNumber: currentTurn
      }]);

    } finally {
      // 애니메이션 정리
      setTimeout(() => {
        setAnimatingCard(null);
        setSelectedCard(null);
        setShowSkillEffect(false);
        setShowAttackEffect(false);
        setIsLoading(false);
      }, 2000);
    }
  }, [animatingCard, playerEnergy, isLoading, needsPlayerInput, playerID, currentTurn]);

  // 새로운 전투 시작 (승리 후)
  const restartBattle = async () => {
    try {
      setGameState('starting');
      setPlayerEnergy(maxEnergy);
      setBattleLog([]);
      
      // 새로운 전투 시작
      const battleStartData = await BattleService.startBattle(playerID);
      
      if (battleStartData && !battleStartData.error) {
        updateGameStateFromBackend(battleStartData);
        setGameState('ongoing');
        console.log('🆕 새로운 전투 시작됨');
      }
    } catch (error) {
      console.error('❌ 새 전투 시작 실패:', error);
      setGameState('error');
    }
  };

  // 턴 종료 처리
  const handleEndTurn = async () => {
    if (isLoading || !needsPlayerInput) return;

    try {
      setIsLoading(true);
      console.log('🔚 턴 종료 요청');

      // 에너지 복구 (UX)
      setPlayerEnergy(maxEnergy);

      // 백엔드에서 자동으로 몬스터 턴들을 처리하고 상태 반환
      const status = await BattleService.getBattleStatus(playerID);
      updateGameStateFromBackend(status);

      console.log('✅ 턴 종료 완료');

    } catch (error) {
      console.error('❌ 턴 종료 처리 실패:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 선택된 캐릭터 이미지 가져오기
  const getPlayerImageSrc = () => {
    if (selectedCharacter && selectedCharacter.imageKey) {
      return ImageManager.getCharacterImage(selectedCharacter.imageKey);
    }
    return ImageManager.getBattlePlayer();
  };

  // 배경 이미지 스타일 가져오기
  const getBattleBackgroundStyle = () => {
    return {
      backgroundImage: `url(${ImageManager.getBattleBackground()})`
    };
  };

  // 카드 배경 이미지 가져오기
  const getCardBackgroundStyle = (element) => {
    return {
      backgroundImage: `url(${ImageManager.getCardBackground(element)})`
    };
  };

  // 이펙트 이미지 가져오기
  const getEffectImageSrc = (element) => {
    return ImageManager.getEffectImage(element);
  };

  // 승리/패배 상태 확인
  const gameStatus = useMemo(() => {
    if (gameState === 'defeat' || playerHp <= 0) return 'defeat';
    if (gameState === 'victory' && aliveMonsters.length === 0) return 'victory';
    if (gameState === 'error') return 'error';
    return 'ongoing';
  }, [gameState, playerHp, aliveMonsters]);

  // 로딩 중일 때 표시할 UI
  if (isLoading && gameState === 'starting') {
    return (
      <div className="game-container">
        <div className="loading-screen" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          fontSize: '1.5rem',
          color: 'white',
          flexDirection: 'column',
          gap: '20px'
        }}>
          <div>⚔️ 전투 시스템 초기화 중...</div>
          <div style={{ fontSize: '1rem' }}>
            백엔드 연결: {connectionTest ? '✅ 성공' : '⏳ 연결 중...'}
          </div>
          <div style={{ fontSize: '0.9rem', opacity: 0.7 }}>
            Spring MVC 서버와 통신 중입니다.
          </div>
        </div>
      </div>
    );
  }

  // 에러 상태일 때
  if (gameStatus === 'error') {
    return (
      <div className="game-container">
        <div className="error-screen" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          fontSize: '1.5rem',
          color: 'white',
          flexDirection: 'column',
          gap: '20px'
        }}>
          <div>❌ 전투 시스템 오류</div>
          <div style={{ fontSize: '1rem' }}>
            백엔드 서버와의 연결을 확인해주세요.
          </div>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '10px 20px',
              fontSize: '1rem',
              backgroundColor: '#4a9eff',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            새로고침
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="game-container">
      <div
        className="battle-area"
        style={getBattleBackgroundStyle()}
      >
        <div className="player">
          <img
            src={getPlayerImageSrc()}
            alt="Player"
            className="player-sprite"
          />
          <div className="player-stats">
            <div className="player-health">❤️ {playerHp}/{playerMaxHp}</div>
            <div className="player-energy">⚡ Lv.{selectedCharacter?.level || 1}</div>
          </div>
        </div>

        <div className="enemy">
          <img
            src={ImageManager.getBattleEnemy()}
            alt="Enemy"
            className="enemy-sprite"
          />
          <div className="enemy-health">
            {/* 몬스터 체력 정보 표시 */}
            {aliveMonsters.length > 0 ? (
              <div>
                <div>{monsterInfo.name}</div>
                <div>❤️ {monsterInfo.hp}/{monsterInfo.maxHp}</div>
                <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>
                  생존: {aliveMonsters.length}마리
                </div>
              </div>
            ) : (
              <div>적 없음</div>
            )}
          </div>
          {showAttackEffect && selectedCard && (
            <div className="card-effect">
              <img
                src={getEffectImageSrc(selectedCard.element)}
                alt="Effect"
                className="effect-image"
              />
            </div>
          )}
        </div>

        {/* 백엔드 연동 상태 표시 */}
        <div className="turn-info" style={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          background: 'rgba(0,0,0,0.8)',
          color: 'white',
          padding: '10px 15px',
          borderRadius: '10px',
          fontSize: '1rem'
        }}>
          <div>현재 턴: {currentTurn}</div>
          <div>행동 유닛: {currentUnit || '대기중'}</div>
          <div>플레이어 턴: {needsPlayerInput ? '✅' : '❌'}</div>
          <div>백엔드 연결: {connectionTest ? '✅' : '❌'}</div>
          <div>생존 적: {aliveMonsters.length}마리</div>
          <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>
            Spring MVC 연동
          </div>
        </div>

        {/* 게임 상태 메시지 */}
        {gameStatus === 'victory' && (
          <div className="game-status victory" style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'rgba(0,255,0,0.9)',
            color: 'white',
            padding: '20px',
            borderRadius: '15px',
            textAlign: 'center',
            fontSize: '1.5rem',
            zIndex: 1000
          }}>
            <h2>🏆 승리!</h2>
            <p>새로운 전투를 시작합니다...</p>
          </div>
        )}

        {gameStatus === 'defeat' && (
          <div className="game-status defeat" style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'rgba(255,0,0,0.9)',
            color: 'white',
            padding: '20px',
            borderRadius: '15px',
            textAlign: 'center',
            fontSize: '1.5rem',
            zIndex: 1000
          }}>
            <h2>💀 패배!</h2>
            <p>메인 화면으로 돌아갑니다...</p>
          </div>
        )}

        {showSkillEffect && selectedCard && (
          <div className="selected-card-display">
            <div
              className="skill-card"
              style={getCardBackgroundStyle(selectedCard.element)}
            >
              <div className="skill-cost">{selectedCard.cost}</div>
              <div className="skill-name">{selectedCard.name}</div>
              <div className="skill-icon">
                <span className="skill-emoji">{selectedCard.skillImage}</span>
              </div>
              <div className="skill-description">{selectedCard.description}</div>
            </div>
          </div>
        )}
      </div>

      <div className="card-deck">
        <div className="energy-display">{playerEnergy}/{maxEnergy}</div>
        <div className="cards-container">
          {cards.map((card) => (
            <div
              key={card.id}
              className={`card card-${card.element} ${playerEnergy < card.cost || isLoading || !needsPlayerInput ? 'disabled' : ''}`}
              style={{
                ...getCardBackgroundStyle(card.element),
                opacity: (playerEnergy < card.cost || isLoading || !needsPlayerInput) ? 0.5 : 1,
                cursor: (playerEnergy < card.cost || isLoading || !needsPlayerInput) ? 'not-allowed' : 'pointer'
              }}
              onClick={() => handleCardClick(card)}
            >
              <div className="card-cost">{card.cost}</div>
              <div className="card-name">{card.name}</div>
              <div className="card-image">
                <span className="card-emoji">{card.skillIcon}</span>
              </div>
              <div className="card-description">{card.description}</div>
              <div className="card-type">{card.type}</div>
            </div>
          ))}
        </div>
        <button
          className="end-turn-btn"
          onClick={handleEndTurn}
          disabled={gameStatus !== 'ongoing' || isLoading || !needsPlayerInput}
          style={{
            opacity: (gameStatus !== 'ongoing' || isLoading || !needsPlayerInput) ? 0.5 : 1,
            cursor: (gameStatus !== 'ongoing' || isLoading || !needsPlayerInput) ? 'not-allowed' : 'pointer'
          }}
        >
          {isLoading ? '처리중...' : '턴 종료'}
        </button>
      </div>

      {/* 백엔드 전투 로그 표시 */}
      {battleLog.length > 0 && (
        <div className="battle-log" style={{
          position: 'absolute',
          bottom: '10px',
          left: '10px',
          background: 'rgba(0,0,0,0.8)',
          color: 'white',
          padding: '10px',
          borderRadius: '5px',
          maxWidth: '400px',
          maxHeight: '200px',
          fontSize: '0.9rem',
          overflowY: 'auto'
        }}>
          <div style={{ marginBottom: '5px', fontWeight: 'bold' }}>전투 로그:</div>
          {battleLog.slice(-5).map((log, index) => (
            <div key={index} className="log-entry" style={{ marginBottom: '3px' }}>
              <span style={{ color: '#4a9eff' }}>[{log.actorName}]</span> {log.detail}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default React.memo(CardBattleGame);