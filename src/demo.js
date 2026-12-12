const subjects = [
  ['web', 'Lập trình Web', 'Tạo trang web với HTML, CSS, JavaScript và React.', 'web',
    ['Nền tảng Web', 'JavaScript thực hành', 'Xây dựng ứng dụng React'],
    [['Làm quen với HTML', 'Văn bản và liên kết', 'Hình ảnh trong HTML'], ['Biến và kiểu dữ liệu', 'Hàm và phạm vi', 'Mảng và đối tượng'], ['Component đầu tiên', 'Props và state', 'Danh sách và sự kiện']]],
  ['python', 'Lập trình Python', 'Học tư duy lập trình qua bài tập và dự án Python.', 'python',
    ['Python cơ bản', 'Giải quyết bài toán', 'Dự án Python'],
    [['Bắt đầu với Python', 'Biến và dữ liệu', 'Điều kiện và vòng lặp'], ['Danh sách', 'Từ điển', 'Tách bài toán thành hàm'], ['Lên ý tưởng dự án', 'Đọc và ghi file', 'Xây dựng giao diện dòng lệnh']]],
  ['creative', 'Thiết kế số', 'Thực hành bố cục, màu sắc và thiết kế giao diện.', 'creative',
    ['Nền tảng thị giác', 'Thiết kế giao diện', 'Dự án sáng tạo'],
    [['Bố cục cơ bản', 'Màu sắc và tương phản', 'Chọn kiểu chữ'], ['Tìm hiểu người dùng', 'Vẽ wireframe', 'Xây dựng prototype'], ['Viết brief', 'Lên bảng cảm hứng', 'Trình bày ý tưởng']]],
]

const practice = ['Thực hành có hướng dẫn', 'Bài tập cá nhân', 'Làm việc theo nhóm', 'Phát triển ý tưởng', 'Ôn tập giữa học phần', 'Bài tập tổng hợp', 'Lập kế hoạch dự án', 'Hoàn thiện dự án', 'Góp ý và chỉnh sửa', 'Trình bày dự án', 'Tổng kết học phần']

export const demo = subjects.map(([id, title, description, theme, modules, topics]) => ({
  id, title, description, theme,
  modules: modules.map((name, index) => ({
    id: id + '-' + (index + 1), position: index + 1, title: name,
    lessons: [...topics[index], ...practice].map((lesson, number) => ({
      id: id + '-' + index + '-' + number, position: number + 1, title: lesson,
      description: number === 0 ? 'Xem tài liệu và thực hành theo ví dụ của buổi học.' : '',
      resources: id === 'web' && index === 0 && number === 0 ? [
        { id: 'html-demo', title: 'Trang HTML đầu tiên', kind: 'code', filename: 'index.html', url: '/demo/index.txt' },
        { id: 'html-guide', title: 'Tham khảo HTML trên MDN', kind: 'link', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML' },
      ] : [],
    })),
  })),
}))
