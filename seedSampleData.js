// seedSampleData.js
// Run this ONCE with:  node seedSampleData.js
// It will create: 1 player user, 1 team, memberships, and 1 event.

const bcrypt = require('bcryptjs');
const db = require('./db');

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, function (err, row) {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

async function seed() {
  try {
    console.log('🌱 Seeding sample data...');

    // 1) Assume coach user already exists with id = 1
    const coachId = 1;

    // 2) Create a player user if not exists
    const playerEmail = 'player@example.com';
    let player = await get('SELECT * FROM users WHERE email = ?', [playerEmail]);

    if (!player) {
      const passwordHash = await bcrypt.hash('PlayerPass123', 10);
      const createdAt = new Date().toISOString().replace('T', ' ').slice(0, 19);

      const result = await run(
        `INSERT INTO users (name, email, password, role, created_at)
         VALUES (?, ?, ?, ?, ?)`,
        ['Test Player', playerEmail, passwordHash, 'player', createdAt]
      );

      const playerId = result.lastID;
      player = await get('SELECT * FROM users WHERE id = ?', [playerId]);
      console.log('✅ Created player user with id =', playerId);
    } else {
      console.log('ℹ️ Player user already exists with id =', player.id);
    }

    const playerId = player.id;

    // 3) Create a team
    const teamName = 'Cairo Falcons';
    let team = await get('SELECT * FROM teams WHERE name = ?', [teamName]);

    if (!team) {
      const result = await run(
        `INSERT INTO teams (name, sport, age_group, created_by)
         VALUES (?, ?, ?, ?)`,
        [teamName, 'Football', 'U21', coachId]
      );
      const teamId = result.lastID;
      team = await get('SELECT * FROM teams WHERE id = ?', [teamId]);
      console.log('✅ Created team with id =', teamId);
    } else {
      console.log('ℹ️ Team already exists with id =', team.id);
    }

    const teamId = team.id;

    // 4) Link coach to team
    try {
      await run(
        `INSERT INTO user_teams (user_id, team_id, role_in_team)
         VALUES (?, ?, ?)`,
        [coachId, teamId, 'coach']
      );
      console.log('✅ Linked coach to team');
    } catch (err) {
      console.log('ℹ️ Coach already linked to team (or another small error):', err.message);
    }

    // 5) Link player to team
    try {
      await run(
        `INSERT INTO user_teams (user_id, team_id, role_in_team)
         VALUES (?, ?, ?)`,
        [playerId, teamId, 'player']
      );
      console.log('✅ Linked player to team');
    } catch (err) {
      console.log('ℹ️ Player already linked to team (or another small error):', err.message);
    }

    // 6) Create one upcoming event (match)
    const eventTitle = 'League Match vs Zamalek';
    const today = new Date();
    const eventDate = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000); // today + 7 days
    const dateStr = eventDate.toISOString().slice(0, 10); // YYYY-MM-DD
    const timeStr = '18:00';

    const existingEvent = await get(
      'SELECT * FROM events WHERE title = ? AND team_id = ?',
      [eventTitle, teamId]
    );

    if (!existingEvent) {
      await run(
        `INSERT INTO events (team_id, type, title, date, time, location, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [teamId, 'match', eventTitle, dateStr, timeStr, 'Cairo International Stadium', coachId]
      );
      console.log('✅ Created sample event');
    } else {
      console.log('ℹ️ Sample event already exists');
    }

    console.log('🌱 Seeding finished.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  }
}

seed();
