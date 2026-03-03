// Gemini 对话导航栏插件
(function() {
  'use strict';

  // 配置
  const CONFIG = {
    maxQuestionLength: 50, // 问题最大显示长度
    navBarId: 'gemini-nav-bar',
    navItemClass: 'gemini-nav-item',
    navItemActiveClass: 'gemini-nav-item-active',
    storageKey: 'gemini-nav-bar-position' // localStorage 键名
  };

  // 创建导航栏容器
  function createNavBar() {
    // 如果已存在，先移除
    const existing = document.getElementById(CONFIG.navBarId);
    if (existing) {
      existing.remove();
    }

    const navBar = document.createElement('div');
    navBar.id = CONFIG.navBarId;
    navBar.innerHTML = `
      <div class="gemini-nav-header">
        <span class="gemini-nav-title">对话导航</span>
        <button class="gemini-nav-toggle" id="gemini-nav-toggle">收起</button>
      </div>
      <div class="gemini-nav-content" id="gemini-nav-content">
        <div class="gemini-nav-loading">加载中...</div>
      </div>
    `;

    document.body.appendChild(navBar);

    // 恢复保存的位置
    restorePosition(navBar);

    // 添加拖拽功能
    setupDrag(navBar);

    // 添加收起/展开功能
    const toggleBtn = document.getElementById('gemini-nav-toggle');
    const navContent = document.getElementById('gemini-nav-content');
    let isCollapsed = false;

    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation(); // 防止触发拖拽
      isCollapsed = !isCollapsed;
      navContent.style.display = isCollapsed ? 'none' : 'block';
      toggleBtn.textContent = isCollapsed ? '展开' : '收起';
    });

    return navBar;
  }

  // 提取问题文本
  function extractQuestionText(container) {
    // 尝试多种选择器来获取问题文本
    const queryText = container.querySelector('.query-text');
    if (queryText) {
      return queryText.textContent.trim();
    }

    const queryTextLine = container.querySelector('.query-text-line');
    if (queryTextLine) {
      return queryTextLine.textContent.trim();
    }

    // 如果都找不到，尝试获取所有文本内容
    const text = container.textContent.trim();
    return text || '未命名问题';
  }

  // 截断文本
  function truncateText(text, maxLength) {
    if (text.length <= maxLength) {
      return text;
    }
    return text.substring(0, maxLength) + '...';
  }

  // 获取所有用户问题
  function getAllQuestions() {
    const containers = document.querySelectorAll('span.user-query-container');
    const questions = [];

    containers.forEach((container, index) => {
      const questionText = extractQuestionText(container);
      if (questionText) {
        questions.push({
          index: index + 1,
          text: questionText,
          element: container
        });
      }
    });

    return questions;
  }

  // 更新导航栏内容
  function updateNavBar() {
    const navContent = document.getElementById('gemini-nav-content');
    if (!navContent) {
      return;
    }

    const questions = getAllQuestions();

    if (questions.length === 0) {
      navContent.innerHTML = '<div class="gemini-nav-empty">暂无问题</div>';
      return;
    }

    navContent.innerHTML = questions.map((q, idx) => {
      const truncatedText = truncateText(q.text, CONFIG.maxQuestionLength);
      return `
        <div class="${CONFIG.navItemClass}" data-index="${idx}" data-question-index="${q.index}">
          <span class="gemini-nav-item-number">${q.index}</span>
          <span class="gemini-nav-item-text" title="${q.text}">${truncatedText}</span>
        </div>
      `;
    }).join('');

    // 添加点击事件
    navContent.querySelectorAll(`.${CONFIG.navItemClass}`).forEach(item => {
      item.addEventListener('click', () => {
        const questionIndex = parseInt(item.dataset.questionIndex) - 1;
        scrollToQuestion(questionIndex);
        highlightNavItem(item);
      });
    });
  }

  // 滚动到指定问题
  function scrollToQuestion(index) {
    const questions = getAllQuestions();
    if (index < 0 || index >= questions.length) {
      return;
    }

    const targetElement = questions[index].element;
    if (targetElement) {
      targetElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
        inline: 'nearest'
      });

      // 高亮目标元素（可选）
      targetElement.style.transition = 'background-color 0.3s';
      targetElement.style.backgroundColor = 'rgba(66, 133, 244, 0.1)';
      setTimeout(() => {
        targetElement.style.backgroundColor = '';
      }, 2000);
    }
  }

  // 高亮当前导航项
  function highlightNavItem(item) {
    // 移除所有高亮
    document.querySelectorAll(`.${CONFIG.navItemClass}`).forEach(el => {
      el.classList.remove(CONFIG.navItemActiveClass);
    });
    // 添加高亮
    item.classList.add(CONFIG.navItemActiveClass);
  }

  // 保存位置到 localStorage
  function savePosition(navBar) {
    const rect = navBar.getBoundingClientRect();
    const position = {
      left: rect.left,
      top: rect.top
    };
    try {
      localStorage.setItem(CONFIG.storageKey, JSON.stringify(position));
    } catch (e) {
      console.warn('无法保存导航栏位置:', e);
    }
  }

  // 恢复保存的位置
  function restorePosition(navBar) {
    try {
      const saved = localStorage.getItem(CONFIG.storageKey);
      if (saved) {
        const position = JSON.parse(saved);
        // 验证位置是否在视窗内
        if (position.left >= 0 && position.top >= 0) {
          navBar.style.left = position.left + 'px';
          navBar.style.top = position.top + 'px';
          navBar.style.right = 'auto';
          navBar.style.transform = 'none';
          return;
        }
      }
    } catch (e) {
      console.warn('无法恢复导航栏位置:', e);
    }
    // 如果没有保存的位置，使用默认位置（右侧居中）
    navBar.style.right = '20px';
    navBar.style.top = '50%';
    navBar.style.transform = 'translateY(-50%)';
  }

  // 设置拖拽功能
  function setupDrag(navBar) {
    const header = navBar.querySelector('.gemini-nav-header');
    if (!header) return;

    let isDragging = false;
    let currentX = 0;
    let currentY = 0;
    let initialX = 0;
    let initialY = 0;
    let xOffset = 0;
    let yOffset = 0;

    // 获取当前位置
    function getCurrentPosition() {
      const rect = navBar.getBoundingClientRect();
      return {
        left: rect.left,
        top: rect.top
      };
    }

    // 限制位置在视窗内
    function constrainPosition(x, y) {
      const navRect = navBar.getBoundingClientRect();
      const navWidth = navRect.width;
      const navHeight = navRect.height;
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;

      // 限制在视窗内
      x = Math.max(0, Math.min(x, windowWidth - navWidth));
      y = Math.max(0, Math.min(y, windowHeight - navHeight));

      return { x, y };
    }

    // 鼠标按下
    header.addEventListener('mousedown', (e) => {
      // 如果点击的是按钮，不触发拖拽
      if (e.target.closest('.gemini-nav-toggle')) {
        return;
      }

      initialX = e.clientX - xOffset;
      initialY = e.clientY - yOffset;

      if (e.button === 0) { // 左键
        isDragging = true;
        header.style.cursor = 'grabbing';
        navBar.style.cursor = 'grabbing';
        navBar.classList.add('gemini-nav-dragging');

        // 获取当前偏移量
        const currentPos = getCurrentPosition();
        xOffset = currentPos.left;
        yOffset = currentPos.top;
      }
    });

    // 鼠标移动
    document.addEventListener('mousemove', (e) => {
      if (isDragging) {
        e.preventDefault();

        currentX = e.clientX - initialX;
        currentY = e.clientY - initialY;

        // 限制位置
        const constrained = constrainPosition(currentX, currentY);

        xOffset = constrained.x;
        yOffset = constrained.y;

        // 更新位置
        navBar.style.left = xOffset + 'px';
        navBar.style.top = yOffset + 'px';
        navBar.style.right = 'auto';
        navBar.style.transform = 'none';
      }
    });

    // 鼠标释放
    document.addEventListener('mouseup', () => {
      if (isDragging) {
        isDragging = false;
        header.style.cursor = 'grab';
        navBar.style.cursor = 'default';
        navBar.classList.remove('gemini-nav-dragging');

        // 保存位置
        savePosition(navBar);
      }
    });

    // 设置初始光标样式
    header.style.cursor = 'grab';
    header.style.userSelect = 'none';
  }

  // 监听页面滚动，自动高亮当前可见的问题
  function setupScrollListener() {
    let ticking = false;

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const questions = getAllQuestions();
          const navItems = document.querySelectorAll(`.${CONFIG.navItemClass}`);

          // 找到当前最接近顶部的问题
          let currentIndex = -1;
          let minDistance = Infinity;

          questions.forEach((q, index) => {
            const rect = q.element.getBoundingClientRect();
            if (rect.top >= 0 && rect.top < window.innerHeight / 2) {
              const distance = Math.abs(rect.top);
              if (distance < minDistance) {
                minDistance = distance;
                currentIndex = index;
              }
            }
          });

          // 高亮对应的导航项
          if (currentIndex >= 0 && navItems[currentIndex]) {
            highlightNavItem(navItems[currentIndex]);
          }

          ticking = false;
        });
        ticking = true;
      }
    });
  }

  // 初始化
  function init() {
    // 等待页面加载完成
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        setTimeout(initNavBar, 1000);
      });
    } else {
      setTimeout(initNavBar, 1000);
    }
  }

  function initNavBar() {
    // 创建导航栏
    createNavBar();
    
    // 初始更新
    updateNavBar();

    // 设置滚动监听
    setupScrollListener();

    // 监听DOM变化，自动更新导航栏
    const observer = new MutationObserver((mutations) => {
      let shouldUpdate = false;
      
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === 1) { // Element node
              // 检查是否添加了新的问题容器
              if (node.classList && node.classList.contains('user-query-container')) {
                shouldUpdate = true;
              }
              // 检查子节点中是否有新的问题容器
              if (node.querySelector && node.querySelector('.user-query-container')) {
                shouldUpdate = true;
              }
            }
          });
        }
      });

      if (shouldUpdate) {
        // 防抖处理
        clearTimeout(updateNavBar.timeout);
        updateNavBar.timeout = setTimeout(() => {
          updateNavBar();
        }, 500);
      }
    });

    // 开始观察
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  // 启动
  init();
})();

