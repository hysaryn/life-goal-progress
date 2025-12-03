import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Root route
app.get('/', (req, res) => {
  res.json({ message: '人生不过三万天 - API', version: '1.0.0' });
});

// Get all goals with their sub-goals
app.get('/api/goals', async (req, res) => {
  try {
    const goals = await prisma.goal.findMany({
      include: {
        subGoals: {
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
      orderBy: {
        position: 'asc',
      },
    });
    res.json(goals);
  } catch (error) {
    console.error('Error fetching goals:', error);
    res.status(500).json({ error: 'Failed to fetch goals' });
  }
});

// Create a new goal
app.post('/api/goals', async (req, res) => {
  try {
    const { title, description } = req.body;
    // Get the max position and add 1 for the new goal (optimized with findFirst)
    const lastGoal = await prisma.goal.findFirst({
      orderBy: { position: 'desc' },
      select: { position: true },
    });
    const newPosition = lastGoal ? lastGoal.position + 1 : 0;
    
    const goal = await prisma.goal.create({
      data: {
        title,
        description,
        position: newPosition,
      },
      include: {
        subGoals: true,
      },
    });
    res.json(goal);
  } catch (error) {
    console.error('Error creating goal:', error);
    res.status(500).json({ error: 'Failed to create goal' });
  }
});

// Update a goal
app.put('/api/goals/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;
    const goal = await prisma.goal.update({
      where: { id },
      data: {
        title,
        description,
      },
      include: {
        subGoals: true,
      },
    });
    res.json(goal);
  } catch (error) {
    console.error('Error updating goal:', error);
    res.status(500).json({ error: 'Failed to update goal' });
  }
});

// Delete a goal
app.delete('/api/goals/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.goal.delete({
      where: { id },
    });
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting goal:', error);
    res.status(500).json({ error: 'Failed to delete goal' });
  }
});

// Create a new sub-goal
app.post('/api/goals/:goalId/subgoals', async (req, res) => {
  try {
    const { goalId } = req.params;
    const { title, description, progress } = req.body;
    const subGoal = await prisma.subGoal.create({
      data: {
        title,
        description,
        progress: progress || 0,
        goalId,
      },
    });
    res.json(subGoal);
  } catch (error) {
    console.error('Error creating sub-goal:', error);
    res.status(500).json({ error: 'Failed to create sub-goal' });
  }
});

// Update a sub-goal
app.put('/api/subgoals/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, progress } = req.body;
    const subGoal = await prisma.subGoal.update({
      where: { id },
      data: {
        title,
        description,
        progress: progress !== undefined ? progress : undefined,
      },
    });
    res.json(subGoal);
  } catch (error) {
    console.error('Error updating sub-goal:', error);
    res.status(500).json({ error: 'Failed to update sub-goal' });
  }
});

// Delete a sub-goal
app.delete('/api/subgoals/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.subGoal.delete({
      where: { id },
    });
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting sub-goal:', error);
    res.status(500).json({ error: 'Failed to delete sub-goal' });
  }
});

// Reorder goals
app.put('/api/goals/reorder', async (req, res) => {
  try {
    const { goalIds } = req.body; // Array of goal IDs in the new order
    if (!Array.isArray(goalIds)) {
      return res.status(400).json({ error: 'goalIds must be an array' });
    }

    // Use a transaction for faster, atomic updates
    await prisma.$transaction(
      goalIds.map((goalId, index) =>
        prisma.goal.update({
          where: { id: goalId },
          data: { position: index },
        })
      )
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Error reordering goals:', error);
    res.status(500).json({ error: 'Failed to reorder goals' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

