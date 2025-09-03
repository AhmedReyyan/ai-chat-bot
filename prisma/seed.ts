import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Create a sample conversation
  const conversation = await prisma.conversation.create({
    data: {
      title: 'Welcome to John Doe AI',
      model: 'llama-3.3-70b-versatile',
    },
  })

  // Add some sample messages
  await prisma.message.createMany({
    data: [
      {
        conversationId: conversation.id,
        role: 'user',
        content: 'Hello! Who are you?',
      },
      {
        conversationId: conversation.id,
        role: 'assistant',
        content: "I'm the Beyoncé of anonymity — minus the Grammys. But seriously, I'm John Doe, your friendly AI assistant who's been helping people in form fields since 1999. How can I assist you today?",
      },
    ],
  })

  console.log('Seed data created successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
