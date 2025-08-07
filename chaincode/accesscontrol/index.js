// Hyperledger Fabric Chaincode for Access Control Logging
// This would be deployed to the Fabric network in production

const { Contract } = require('fabric-contract-api');

class AccessControlContract extends Contract {
  
  async initLedger(ctx) {
    console.info('============= START : Initialize Ledger ===========');
    console.info('============= END : Initialize Ledger ===========');
  }

  async logAccess(ctx, userId, action, status, ipAddress, timestamp, details = '') {
    console.info('============= START : Log Access Event ===========');
    
    const logId = ctx.stub.getTxID();
    
    const accessLog = {
      docType: 'accessLog',
      logId,
      userId,
      action,
      status,
      ipAddress,
      timestamp,
      details,
      blockNumber: ctx.stub.getTxTimestamp()
    };

    await ctx.stub.putState(logId, Buffer.from(JSON.stringify(accessLog)));
    
    console.info(`Access logged: ${userId} - ${action} - ${status}`);
    console.info('============= END : Log Access Event ===========');
    
    return JSON.stringify(accessLog);
  }

  async getLogs(ctx, userId) {
    console.info('============= START : Get User Logs ===========');
    
    const queryString = {
      selector: {
        docType: 'accessLog',
        userId: userId
      },
      sort: [
        { timestamp: 'desc' }
      ],
      limit: 100
    };

    const iterator = await ctx.stub.getQueryResult(JSON.stringify(queryString));
    const logs = await this._getAllResults(iterator);
    
    console.info(`Found ${logs.length} logs for user ${userId}`);
    console.info('============= END : Get User Logs ===========');
    
    return JSON.stringify(logs);
  }

  async getAllLogs(ctx) {
    console.info('============= START : Get All Logs ===========');
    
    const queryString = {
      selector: {
        docType: 'accessLog'
      },
      sort: [
        { timestamp: 'desc' }
      ],
      limit: 1000
    };

    const iterator = await ctx.stub.getQueryResult(JSON.stringify(queryString));
    const logs = await this._getAllResults(iterator);
    
    console.info(`Found ${logs.length} total logs`);
    console.info('============= END : Get All Logs ===========');
    
    return JSON.stringify(logs);
  }

  async getLogsByDateRange(ctx, startDate, endDate) {
    console.info('============= START : Get Logs By Date Range ===========');
    
    const queryString = {
      selector: {
        docType: 'accessLog',
        timestamp: {
          '$gte': startDate,
          '$lte': endDate
        }
      },
      sort: [
        { timestamp: 'desc' }
      ]
    };

    const iterator = await ctx.stub.getQueryResult(JSON.stringify(queryString));
    const logs = await this._getAllResults(iterator);
    
    console.info(`Found ${logs.length} logs between ${startDate} and ${endDate}`);
    console.info('============= END : Get Logs By Date Range ===========');
    
    return JSON.stringify(logs);
  }

  async getLogsByStatus(ctx, status) {
    console.info('============= START : Get Logs By Status ===========');
    
    const queryString = {
      selector: {
        docType: 'accessLog',
        status: status
      },
      sort: [
        { timestamp: 'desc' }
      ]
    };

    const iterator = await ctx.stub.getQueryResult(JSON.stringify(queryString));
    const logs = await this._getAllResults(iterator);
    
    console.info(`Found ${logs.length} logs with status ${status}`);
    console.info('============= END : Get Logs By Status ===========');
    
    return JSON.stringify(logs);
  }

  async _getAllResults(iterator) {
    const allResults = [];
    
    while (true) {
      const res = await iterator.next();
      
      if (res.value && res.value.value.toString()) {
        const Key = res.value.key;
        let Record;
        
        try {
          Record = JSON.parse(res.value.value.toString('utf8'));
        } catch (err) {
          console.log(err);
          Record = res.value.value.toString('utf8');
        }
        
        allResults.push({ Key, Record });
      }
      
      if (res.done) {
        console.log('End of data');
        await iterator.close();
        console.info(allResults);
        return allResults;
      }
    }
  }
}

module.exports = AccessControlContract;