import React, { useState } from 'react';
import CardBattleGame from './battlescreen/CardBattleGame';
import ConnectionTest from './components/ConnectionTest';
import './App.css';

function App() {
  const [showConnectionTest, setShowConnectionTest] = useState(true);
  
  // 데이터베이스에 실제 존재하는 테스트 캐릭터 데이터
  const [selectedCharacter] = useState({
    id: 'warrior',
    name: '테스트 전사',
    imageKey: 'warrior',
    level: 5,
    hp: 100,
    maxHp: 100,
    attack: 20,
    luck: 8,
    playerID: 'TEST_PLAYER' // 데이터베이스의 Player_ID와 정확히 매칭
  });

  // 기본 인벤토리 데이터 (테스트용)
  const [playerInventory] = useState({
    skills: [
      { id: 'SKILL_001', name: '화염구', element: 'fire' },
      { id: 'SKILL_002', name: '물의 구슬', element: 'water' },
      { id: 'SKILL_003', name: '자연의 구슬', element: 'nature' },
      { id: 'SKILL_004', name: '무속성 구슬', element: 'none' }
    ],
    items: [],
    artifacts: [],
    stats: {
      maxHp: 0,
      maxEnergy: 0,
      attack: 0,
      luck: 0
    }
  });

  const handleBattleWin = () => {
    console.log('🏆 배틀 승리!');
    alert('승리하셨습니다! 🎉');
  };

  const handleBattleLose = () => {
    console.log('💀 배틀 패배!');
    alert('패배했습니다... 😢');
  };

  const handleBackToMain = () => {
    console.log('🏠 메인으로 돌아가기');
    alert('메인 화면으로 돌아가기 (실제 게임에서는 화면 전환)');
  };

  return (
    <div className="App">
      {/* 캐릭터 정보 표시 */}
      <div style={{
        position: 'fixed',
        top: '10px',
        left: '10px',
        background: 'rgba(0,0,0,0.8)',
        color: 'white',
        padding: '10px',
        borderRadius: '5px',
        fontSize: '0.9rem',
        zIndex: 10000
      }}>
        <div>🎮 테스트 캐릭터</div>
        <div>Player ID: {selectedCharacter.playerID}</div>
        <div>이름: {selectedCharacter.name}</div>
        <div>HP: {selectedCharacter.hp}/{selectedCharacter.maxHp}</div>
        <div>공격력: {selectedCharacter.attack}</div>
        <div>행운: {selectedCharacter.luck}</div>
      </div>

      <CardBattleGame 
        selectedCharacter={selectedCharacter}
        onBackToMain={handleBackToMain}
        onBattleWin={handleBattleWin}
        onBattleLose={handleBattleLose}
        playerInventory={playerInventory}
      />
      
      {/* 개발 및 테스트용 연결 테스트 컴포넌트 */}
      {showConnectionTest && (
        <div style={{
          position: 'fixed',
          top: '10px',
          right: '10px',
          zIndex: 10000
        }}>
          <ConnectionTest />
          <button
            onClick={() => setShowConnectionTest(false)}
            style={{
              position: 'absolute',
              top: '-5px',
              right: '-5px',
              background: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '50%',
              width: '20px',
              height: '20px',
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            ×
          </button>
        </div>
      )}
      
      {/* 연결 테스트 다시 보기 버튼 */}
      {!showConnectionTest && (
        <button
          onClick={() => setShowConnectionTest(true)}
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            background: '#4a9eff',
            color: 'white',
            border: 'none',
            borderRadius: '50px',
            padding: '10px 15px',
            cursor: 'pointer',
            zIndex: 10000,
            fontSize: '12px'
          }}
        >
          🔧 연결 테스트
        </button>
      )}
      
      {/* 캐릭터 변경 테스트 버튼들 */}
      <div style={{
        position: 'fixed',
        bottom: '10px',
        left: '10px',
        display: 'flex',
        gap: '5px',
        zIndex: 10000
      }}>
        <button
          onClick={() => {
            selectedCharacter.playerID = 'PLAYER_war';
            selectedCharacter.name = '전사';
            window.location.reload();
          }}
          style={{
            padding: '5px 10px',
            background: '#ff6b6b',
            color: 'white',
            border: 'none',
            borderRadius: '3px',
            fontSize: '0.8rem',
            cursor: 'pointer'
          }}
        >
          전사
        </button>
        <button
          onClick={() => {
            selectedCharacter.playerID = 'PLAYER_rog';
            selectedCharacter.name = '도적';
            window.location.reload();
          }}
          style={{
            padding: '5px 10px',
            background: '#4ecdc4',
            color: 'white',
            border: 'none',
            borderRadius: '3px',
            fontSize: '0.8rem',
            cursor: 'pointer'
          }}
        >
          도적
        </button>
        <button
          onClick={() => {
            selectedCharacter.playerID = 'PLAYER_mag';
            selectedCharacter.name = '마법사';
            window.location.reload();
          }}
          style={{
            padding: '5px 10px',
            background: '#a8e6cf',
            color: 'white',
            border: 'none',
            borderRadius: '3px',
            fontSize: '0.8rem',
            cursor: 'pointer'
          }}
        >
          마법사
        </button>
      </div>
    </div>
  );
}

export default App;