import mongoose from 'mongoose';
import { db } from './lib/db.js';
import { ROLES } from './constants/roles.js';
import 'dotenv/config';

async function testHierarchy() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const User = mongoose.models.User || mongoose.model('User');

        // 1. Find a Div Head
        const divHead = await User.findOne({ role: { $in: [ROLES.DIVISIONAL_HEAD, 'Divisional Head'] } }).lean();
        if (divHead) {
            console.log(`\nTesting Div Head: ${divHead.name} (${divHead.id})`);
            const pms = await db.getPMsManagedByUser(divHead.id, ROLES.DIVISIONAL_HEAD);
            console.log(`Managed PMs: ${pms.join(', ')}`);
        } else {
            console.log('\nNo Div Head found in DB');
        }

        // 2. Find a Dept Head
        const deptHead = await User.findOne({ role: { $in: [ROLES.DEPARTMENT_HEAD, 'Department Head'] } }).lean();
        if (deptHead) {
            console.log(`\nTesting Dept Head: ${deptHead.name} (${deptHead.id})`);
            const pms = await db.getPMsManagedByUser(deptHead.id, ROLES.DEPARTMENT_HEAD);
            console.log(`Managed PMs: ${pms.join(', ')}`);
        } else {
            console.log('\nNo Dept Head found in DB');
        }

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

testHierarchy();
